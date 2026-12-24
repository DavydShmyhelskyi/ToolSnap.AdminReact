import { ButtonBase } from "@mui/material";

/** Мініатюра, що відкриває фото: справжня кнопка, тож працює й з клавіатури. */
export const PhotoButton = ({ label, onClick, width = 140, children }) => (
  <ButtonBase
    aria-label={label}
    onClick={onClick}
    sx={{
      width,
      display: "block",
      cursor: "zoom-in",
      borderRadius: "8px",
      "&:focus-visible": { outline: "3px solid", outlineColor: "primary.main", outlineOffset: 2 },
    }}
  >
    {children}
  </ButtonBase>
);
