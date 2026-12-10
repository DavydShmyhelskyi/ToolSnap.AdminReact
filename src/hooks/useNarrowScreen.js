import { useMediaQuery } from "@mui/material";

// Вузький екран (телефон, < 600 px): головні списки показуються стовпчиком без
// горизонтальної прокрутки таблиці (docs/ui-ux.md, В6 / U7).
export const NARROW_QUERY = "(max-width:599.95px)";

export const useNarrowScreen = () => useMediaQuery(NARROW_QUERY, { noSsr: true });
