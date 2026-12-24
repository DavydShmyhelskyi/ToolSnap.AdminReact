import { Badge } from "@mui/material";

// Лічильник на куті іконки. Більшість місць навколо (шапка, згорнуте меню) обрізають усе, що виходить за край,
// тому кружечок трохи зсунуто всередину: «99+» видно повністю.
export const CountBadge = ({ count, label, children }) => (
  <Badge
    badgeContent={count}
    color="error"
    max={99}
    invisible={!count}
    slotProps={{ badge: count && label ? { role: "img", "aria-label": label } : {} }}
    sx={{
      "& .MuiBadge-badge": {
        top: 3,
        right: 3,
        height: 18,
        minWidth: 18,
        px: 0.5,
        fontSize: 11,
        fontWeight: 700,
        lineHeight: 1,
        whiteSpace: "nowrap",
      },
    }}
  >
    {children}
  </Badge>
);
