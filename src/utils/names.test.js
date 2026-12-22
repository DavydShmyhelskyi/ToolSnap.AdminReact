import { describe, expect, it } from "vitest";
import { prettyModel, prettyTitle } from "./names";

// Той самий набір — у test/utils/names_test.dart застосунку.
describe("назви довідників для людини", () => {
  it.each([
    ["dewalt dcd778", "DeWalt DCD778"],
    ["bosch gsb 18v-55", "Bosch GSB 18V-55"],
    ["bosch gws 750-125", "Bosch GWS 750-125"],
    ["bosch professional set 40", "Bosch Professional Set 40"],
    ["makita hr2470", "Makita HR2470"],
    ["man tgs 33.400", "MAN TGS 33.400"],
    ["mercedes-benz sprinter 316", "Mercedes-Benz Sprinter 316"],
    ["jcb 3cx", "JCB 3CX"],
    ["caterpillar 320d", "Caterpillar 320D"],
    ["напівпричіп", "Напівпричіп"],
    ["Hilti TE 6-A22", "Hilti TE 6-A22"],
    ["generic", "Без бренду"],
    ["дриль (generic)", "Дриль, модель не вказано"],
  ])("модель «%s»", (raw, shown) => expect(prettyModel(raw)).toBe(shown));

  it.each([
    ["перфоратор", "Перфоратор"],
    ["осцпв", "ОСЦПВ"],
    ["на то", "На ТО"],
    ["сідловий тягач", "Сідловий тягач"],
    ["in use", "In use"],
    ["", ""],
  ])("назва «%s»", (raw, shown) => expect(prettyTitle(raw)).toBe(shown));
});
