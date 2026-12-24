import { Children, Fragment, isValidElement } from "react";
import { CustomRoutes, Resource } from "react-admin";
import { describe, expect, it } from "vitest";
import { panelRoutes } from "../panelRoutes";
import { ROLE_ADMIN, ROLE_APP_DEVELOPER, ROLE_OWNER } from "../../utils/roles";
import { accessTree, branchesTo, flatten, treeFor } from "./menuTree";

// Адреси, зареєстровані для ролі: списки ресурсів і окремі сторінки.
const routesOf = (element) =>
  Children.toArray(element).flatMap((child) => {
    if (!isValidElement(child)) return [];
    if (child.type === Fragment || child.type === CustomRoutes) return routesOf(child.props.children);
    if (child.type === Resource) return child.props.list ? [`/${child.props.name}`] : [];
    return [child.props.path];
  });

// Без пункту навмисно: профіль відкриває кнопка в шапці, «statistics» — стара адреса «Огляду»,
// модулі адміністратор лише переглядає за кнопкою на сторінці вимкненого модуля.
const WITHOUT_ITEM = {
  [ROLE_OWNER]: ["/profile", "/statistics"],
  [ROLE_ADMIN]: ["/profile", "/statistics", "/modules"],
  [ROLE_APP_DEVELOPER]: ["/profile", "/statistics"],
};

// Дозволи, які віддає сервер (DeveloperPermissions), і один майбутній, про який панель ще не знає.
const SECTIONS = [
  "overview",
  "tools.catalog",
  "tools.assignments",
  "tools.transfers",
  "tools.photos",
  "tools.detected",
  "fleet.vehicles",
  "fleet.assignments",
  "fleet.transfers",
  "fleet.couplings",
  "fleet.maintenance",
  "fleet.documents",
  "fleet.fuel",
  "damage.liabilities",
  "damage.reports",
  "damage.overdue",
  "damage.valuation",
  "work.reports",
  "work.rentals",
  "people.users",
  "people.hours",
  "people.sync",
  "people.locations",
  "settings.dictionaries",
  "settings.import",
  "settings.contours",
  "settings.modules",
  "future.thing",
].map((key) => ({ key, group: key.split(".")[0], canView: true, canEdit: true }));

describe("дерево меню", () => {
  it.each([ROLE_OWNER, ROLE_ADMIN, ROLE_APP_DEVELOPER])(
    "%s: кожна сторінка має рівно один пункт, і жоден не веде в нікуди",
    (role) => {
      const items = flatten(treeFor(role)).map((node) => node.to);
      const pages = ["/", ...routesOf(panelRoutes(role))];

      expect(items.filter((to, index) => items.indexOf(to) !== index)).toEqual([]);
      expect([...items, ...WITHOUT_ITEM[role]].sort()).toEqual(pages.sort());
    },
  );

  it("картка запису належить гілці свого списку, схожі адреси не плутаються", () => {
    const tree = treeFor(ROLE_OWNER);

    expect(branchesTo(tree, "/tools/1/show")).toEqual(["tools"]);
    expect(branchesTo(tree, "/tool-types/create")).toEqual(["settings", "dictionaries"]);
    expect(branchesTo(tree, "/work-time")).toEqual([]);
    expect(branchesTo(tree, "/profile")).toBeNull();
  });

  it("розробник у компанії бачить лише видане, а вимкнений модуль не показується", () => {
    const visiting = { permissions: { "tools.photos": "view", "settings.modules": "view" } };
    const seen = flatten(treeFor(ROLE_ADMIN, { visiting })).map((node) => node.to);

    expect(seen).toEqual(["/", "/tool-photos", "/photo-sessions", "/photos-for-detection", "/modules"]);
    expect(flatten(treeFor(ROLE_OWNER, { isEnabled: () => false })).map((node) => node.to)).not.toContain(
      "/rentals",
    );
  });
});

describe("дерево доступів розробника", () => {
  const tree = accessTree(SECTIONS);

  it("повторює меню: ті самі гілки, порядок і назви", () => {
    const menu = treeFor(ROLE_OWNER);
    const known = tree.filter((node) => node.key !== "future");

    expect(known.map((node) => node.label)).toEqual(menu.map((node) => node.label));
    const fleet = (nodes) =>
      nodes.find((node) => node.label === "Menu.tekhnika").children.map((node) => node.label);
    // Автопарк і пошук за номером відкриває один дозвіл.
    expect(fleet(tree)).toEqual(fleet(menu).filter((label) => label !== "Menu.poshuk_za_nomerom"));
  });

  it("кожен дозвіл сервера — рівно один рядок, зокрема невідомий панелі", () => {
    const keys = tree.flatMap((node) => (node.children ?? [node]).map((row) => row.key));

    expect([...keys].sort()).toEqual(SECTIONS.map((section) => section.key).sort());
  });

  it("дозвіл на всі довідники стоїть у «Налаштуваннях», а не серед людей", () => {
    const branchOf = (key) => tree.find((node) => node.children?.some((row) => row.key === key))?.label;

    expect(branchOf("settings.dictionaries")).toBe("menu.settings");
    expect(tree.find((node) => node.label === "menu.settings").children[0]).toMatchObject({
      label: "Menu.dovidnyky",
      also: ["Menu.typy_lokatsii"],
    });
  });
});
