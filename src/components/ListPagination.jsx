import { Box, Typography } from "@mui/material";
import { Pagination, useListContext } from "react-admin";
import { tr } from "../i18n";

/**
 * Пагінація зі зведенням: скільки записів знайдено (уже після фільтрів)
 * і на якій сторінці з якої кількості ми зараз. Стандартний рядок
 * react-admin показує лише діапазон «1–10 з 15».
 */
const plural = (count) => {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return tr("ListPagination.zapys");
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return tr("ListPagination.zapysy");
  return tr("ListPagination.zapysiv");
};

export const ListPagination = (props) => {
  const { total, page, perPage, isPending } = useListContext();

  const pageCount = total && perPage ? Math.max(1, Math.ceil(total / perPage)) : 1;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 1,
        px: 2,
        // Діапазон «1–8 з 8» дублює зведення ліворуч — ховаємо його.
        "& .MuiTablePagination-displayedRows": { display: "none" },
      }}
    >
      <Typography variant="body2" color="text.secondary">
        {isPending || total == null
          ? "…"
          : total === 0
            ? tr("ListPagination.zapysiv_ne_znaideno")
            : tr("ListPagination.znaideno_storinka_z", { total, v2: plural(total), page, pageCount })}
      </Typography>

      <Pagination {...props} />
    </Box>
  );
};
