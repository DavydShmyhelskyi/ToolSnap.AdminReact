import { createElement, useEffect, useMemo, useRef, useState } from "react";
import { useSidebarState, usePermissions } from "react-admin";
import { Link, useLocation } from "react-router-dom";
import {
  Box,
  ClickAwayListener,
  Collapse,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Popper,
  Typography,
} from "@mui/material";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { CountBadge } from "../../components/CountBadge";
import { useModules } from "../../features/modules/useModules";
import { useAttention } from "../../features/attention/useAttention";
import { useNarrowScreen } from "../../hooks/useNarrowScreen";
import { developerCompany } from "../../features/developer/company";
import { showcaseUser } from "../../features/showcase/showcase";
import { tokenManager } from "../../utils/tokenManager";
import { tr } from "../../i18n";
import { branchesTo, flatten, matches, treeFor } from "./menuTree";
import { readOpen, saveOpen } from "./menuOpen";

// Меню-дерево (menuTree.js). У розгорнутій панелі гілки розкриваються вниз на місці, відкритими можуть
// лишатися кілька, стан запам'ятовується. У згорнутій панелі гілка показується спливним меню.

// Лічильник на куті іконки — лише в згорнутому меню.
const Count = ({ count, children }) => (
  <CountBadge count={count} label={count ? tr("attention.count", { count }) : undefined}>
    {children}
  </CountBadge>
);

// Окрема колонка праворуч у кожному рядку: назва переноситься й під лічильник не заходить.
const Pill = ({ count }) => (
  <Box sx={{ minWidth: 30, flexShrink: 0, display: "flex", justifyContent: "flex-end" }}>
    {count > 0 && (
      <Box
        component="span"
        role="img"
        aria-label={tr("attention.count", { count })}
        sx={{
          minWidth: 20,
          height: 20,
          px: 0.5,
          borderRadius: 10,
          bgcolor: "error.main",
          color: "error.contrastText",
          fontSize: 11,
          fontWeight: 700,
          lineHeight: "20px",
          textAlign: "center",
        }}
      >
        {count > 99 ? "99+" : count}
      </Box>
    )}
  </Box>
);

// Місце під стрілку гілки, щоб лічильники всіх рядків стояли в одну колонку.
const Chevron = ({ children }) => (
  <Box sx={{ width: 16, flexShrink: 0, display: "flex", justifyContent: "center" }}>{children}</Box>
);

const Arrow = ({ expanded }) => (
  <ChevronRightRoundedIcon
    fontSize="small"
    sx={{
      // Меню темне в обох темах: колір його тексту, а не теми сторінки.
      color: "inherit",
      opacity: 0.75,
      transform: expanded ? "rotate(90deg)" : "none",
      transition: "transform 180ms ease",
    }}
  />
);

const textSx = {
  minWidth: 0,
  "& .MuiListItemText-primary": { whiteSpace: "normal", overflowWrap: "break-word" },
};

// collapsed — згорнуте меню: іконка по центру, щоб лічильник на її куті вміщався в ширину панелі.
const rowSx = (highlighted, collapsed = false) => ({
  borderRadius: 1,
  pl: collapsed ? 0.75 : undefined,
  pr: 0.5,
  mx: 0.5,
  my: 0.25,
  // Смужка активного пункту — світлий відтінок акценту: видима в обох темах.
  borderLeft: 3,
  borderColor: highlighted ? "primary.light" : "transparent",
});

const countOf = (node, counts) => flatten([node]).reduce((sum, entry) => sum + (counts[entry.to] ?? 0), 0);

// Після розкриття гілки відкритий пункт має бути видно, навіть якщо меню довше за вікно.
// Фігурні дужки обов'язкові: scrollIntoView у нових Chrome повертає Promise, а ефект React — лише функцію.
const showActive = (root) => {
  root?.querySelector('[aria-current="page"]')?.scrollIntoView?.({ block: "nearest" });
};

/** Пункт другого й глибших рівнів; гілка з дітьми розкривається тут же. */
const SubItem = ({ node, depth, menu }) => {
  const { pathname, counts, open, toggle, onNavigate } = menu;
  const toggleRef = useRef(null);
  const selected = matches(node, pathname);
  const label = tr(node.label);
  const expanded = Boolean(node.children) && open.has(node.key);
  const inside = Boolean(node.children) && branchesTo([node], pathname) !== null;

  const link = (
    <ListItemButton
      role="menuitem"
      component={Link}
      to={node.to}
      // Згорнута гілка з відкритим пунктом усередині підсвічується сама.
      selected={selected || (inside && !expanded)}
      aria-current={selected ? "page" : undefined}
      onClick={() => onNavigate(node)}
      sx={{ ...rowSx(selected || inside), pl: 1 + depth * 2, py: 0.25, flex: 1, minWidth: 0 }}
    >
      <ListItemIcon sx={{ minWidth: 28, color: "inherit", "& svg": { fontSize: 18 } }}>
        {createElement(node.icon)}
      </ListItemIcon>
      <ListItemText primary={label} sx={textSx} slotProps={{ primary: { variant: "body2" } }} />
      <Pill count={node.children ? countOf(node, counts) : counts[node.to]} />
      <Chevron />
    </ListItemButton>
  );
  if (!node.children) return link;

  return (
    <Box
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !expanded) return;
        event.stopPropagation();
        toggle(node.key, false);
        toggleRef.current?.focus();
      }}
    >
      {/* Назва відкриває сторінку гілки, стрілка лише розгортає: це дві окремі дії. */}
      <Box sx={{ position: "relative", display: "flex" }}>
        {link}
        <ListItemButton
          ref={toggleRef}
          role="menuitem"
          aria-expanded={expanded}
          aria-label={tr(expanded ? "menu.collapse_branch" : "menu.expand_branch", { name: label })}
          onClick={() => toggle(node.key, !expanded)}
          sx={{
            position: "absolute",
            right: 4,
            top: 0,
            bottom: 0,
            m: 0,
            p: 0,
            width: 24,
            borderRadius: 1,
            flexGrow: 0,
            justifyContent: "center",
            color: selected || (inside && !expanded) ? "#ffffff" : "inherit",
          }}
        >
          <Arrow expanded={expanded} />
        </ListItemButton>
      </Box>
      <Collapse in={expanded} unmountOnExit onEntered={showActive}>
        <List role="group" aria-label={label} dense disablePadding>
          {node.children.map((child) => (
            <SubItem key={child.key} node={child} depth={depth + 1} menu={menu} />
          ))}
        </List>
      </Collapse>
    </Box>
  );
};

const MenuGroup = ({ node, sidebarOpen, expanded, menu, onToggle, onClose }) => {
  // Якір Popper тримаємо в стані (а не в ref): читати ref під час рендера
  // не можна, а Popper потрібен сам DOM-вузол.
  const [anchorEl, setAnchorEl] = useState(null);

  const label = tr(node.label);
  const icon = createElement(node.icon);
  const total = countOf(node, menu.counts);
  const highlighted = branchesTo([node], menu.pathname) !== null;

  // Клавіатура: Esc закриває групу й повертає фокус на неї. У спливному меню так само діє Tab.
  const handleKeyDown = (event) => {
    if (!expanded || (event.key !== "Escape" && (sidebarOpen || event.key !== "Tab"))) return;
    if (event.key === "Escape" || !anchorEl?.contains(event.target)) {
      event.preventDefault();
      anchorEl?.focus();
    }
    onClose();
  };

  const list = (
    <List role="menu" aria-label={label} dense disablePadding>
      {node.children.map((child) => (
        <SubItem key={child.key} node={child} depth={1} menu={menu} />
      ))}
    </List>
  );

  return (
    <Box onKeyDown={handleKeyDown}>
      <ListItemButton
        ref={setAnchorEl}
        onClick={onToggle}
        // Розгорнута гілка показує сам відкритий пункт; згорнута — підсвічується замість нього.
        selected={highlighted && (!sidebarOpen || !expanded)}
        aria-expanded={expanded}
        aria-haspopup="menu"
        aria-label={sidebarOpen ? undefined : label}
        sx={rowSx(highlighted, !sidebarOpen)}
      >
        {/* Колір успадковується: в активному пункті він білий (тема, MuiDrawer). */}
        <ListItemIcon sx={{ minWidth: 34, color: "inherit" }}>
          {sidebarOpen ? icon : <Count count={total}>{icon}</Count>}
        </ListItemIcon>
        {sidebarOpen && (
          <>
            <ListItemText
              primary={label}
              sx={textSx}
              slotProps={{ primary: { sx: { fontWeight: highlighted ? 700 : 500 } } }}
            />
            {/* Сума підпунктів видна й тоді, коли група розгорнута. */}
            <Pill count={total} />
            <Chevron>
              <Arrow expanded={expanded} />
            </Chevron>
          </>
        )}
      </ListItemButton>

      {sidebarOpen ? (
        <Collapse in={expanded} unmountOnExit onEntered={showActive}>
          {list}
        </Collapse>
      ) : (
        <Popper
          open={expanded}
          anchorEl={anchorEl}
          placement="right-start"
          modifiers={[{ name: "offset", options: { offset: [0, 6] } }]}
          sx={{ zIndex: (theme) => theme.zIndex.drawer + 2 }}
        >
          <Paper
            elevation={8}
            sx={{ width: 268, maxHeight: "calc(100vh - 64px)", overflowY: "auto", py: 0.5 }}
          >
            <Typography variant="overline" sx={{ px: 2, fontWeight: 700, color: "text.secondary" }}>
              {label}
            </Typography>
            {list}
          </Paper>
        </Popper>
      )}
    </Box>
  );
};

export const CustomMenu = () => {
  const [sidebarOpen, setSidebarOpen] = useSidebarState();
  const { permissions } = usePermissions();
  const { pathname } = useLocation();
  const { counts } = useAttention();
  const { isEnabled } = useModules();
  const narrow = useNarrowScreen();
  const nav = useRef(null);

  const userId = tokenManager.getUserInfo()?.id;
  const [open, setOpen] = useState(() => readOpen(userId));
  const [flyout, setFlyout] = useState(null);

  // Розробник у чужій компанії бачить лише видані йому пункти.
  const tree = treeFor(permissions, {
    visiting: developerCompany(),
    showcase: Boolean(showcaseUser()),
    isEnabled,
  });

  // Перейшли до іншого пункту (зокрема посиланням зі сторінки) — його гілка розгортається. Згорнути
  // її вручну можна: доки пункт той самий, вона так і лишиться.
  const active = flatten(tree).find((node) => matches(node, pathname))?.key ?? null;
  const [shown, setShown] = useState(null);
  if (active !== shown) {
    setShown(active);
    const branches = branchesTo(tree, pathname) ?? [];
    if (branches.some((key) => !open.has(key))) setOpen(new Set([...open, ...branches]));
  }

  useEffect(() => saveOpen(userId, open), [userId, open]);
  useEffect(() => showActive(nav.current), [active]);

  const toggle = (key, expanded) =>
    setOpen((current) => {
      const next = new Set(current);
      if (expanded) next.add(key);
      else next.delete(key);
      return next;
    });

  const onNavigate = (node) => {
    setFlyout(null);
    // На телефоні меню закриває сторінку: після вибору пункту ховаємо його.
    if (narrow && !node?.children) setSidebarOpen(false);
  };

  const menu = useMemo(() => ({ pathname, counts, open }), [pathname, counts, open]);

  const group = (node) => {
    const expanded = sidebarOpen ? open.has(node.key) : flyout === node.key;
    return (
      <MenuGroup
        key={node.key}
        node={node}
        sidebarOpen={sidebarOpen}
        expanded={expanded}
        menu={{ ...menu, toggle, onNavigate }}
        onToggle={() => (sidebarOpen ? toggle(node.key, !expanded) : setFlyout(expanded ? null : node.key))}
        onClose={() => {
          setFlyout(null);
          if (sidebarOpen) toggle(node.key, false);
        }}
      />
    );
  };

  const single = (node) => {
    const selected = matches(node, pathname);
    const label = tr(node.label);
    const icon = createElement(node.icon);
    return (
      <ListItemButton
        key={node.key}
        component={Link}
        to={node.to}
        selected={selected}
        aria-current={selected ? "page" : undefined}
        aria-label={sidebarOpen ? undefined : label}
        onClick={() => onNavigate(node)}
        sx={rowSx(selected, !sidebarOpen)}
      >
        <ListItemIcon sx={{ minWidth: 34, color: "inherit" }}>
          {sidebarOpen ? icon : <Count count={counts[node.to]}>{icon}</Count>}
        </ListItemIcon>
        {sidebarOpen && (
          <>
            <ListItemText
              primary={label}
              sx={textSx}
              slotProps={{ primary: { sx: { fontWeight: selected ? 700 : 500 } } }}
            />
            <Pill count={counts[node.to]} />
            <Chevron />
          </>
        )}
      </ListItemButton>
    );
  };

  const [first, ...rest] = tree;
  return (
    // Клік поза меню закриває спливне меню згорнутої панелі.
    <ClickAwayListener onClickAway={() => setFlyout(null)}>
      {/* nav, а не ul: серед пунктів є посилання, кнопки й роздільник, а не лише li. */}
      <List component="nav" ref={nav} sx={{ pt: 1 }}>
        {single(first)}
        <Divider sx={{ my: 1 }} />
        {rest.map((node) => (node.children ? group(node) : single(node)))}
      </List>
    </ClickAwayListener>
  );
};
