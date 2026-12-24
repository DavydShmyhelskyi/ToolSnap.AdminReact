import { useState } from "react";
import { useListContext, useNotify } from "react-admin";
import { Button, Menu, MenuItem, ListItemIcon, ListItemText, CircularProgress } from "@mui/material";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import TableViewRoundedIcon from "@mui/icons-material/TableViewRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import PictureAsPdfRoundedIcon from "@mui/icons-material/PictureAsPdfRounded";
import { readVisibleTable, downloadCSV, downloadPDF, downloadXLSX } from "../utils/exportUtils";
import { localDay } from "../utils/datetime";
import { tr } from "../i18n";

/**
 * Експортує саме те, що видно в таблиці: підписи колонок і підставлені
 * значення. Сирі поля запису (ідентифікатори, службові прапорці) до файлу
 * не потрапляють.
 */
export const ExportButton = ({ filename = "export", title = tr("ExportButton.eksport_danykh") }) => {
  const { data, total } = useListContext();
  const notify = useNotify();
  const [anchorEl, setAnchorEl] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleClose = () => setAnchorEl(null);

  const runExport = async (format) => {
    setIsExporting(true);

    try {
      const table = readVisibleTable();

      // Таблиці немає лише у вигляді карток — там експортувати нічого.
      if (!table || table.rows.length === 0) {
        notify(tr("ExportButton.eksport_dostupnyi_u_vyhliadi"), { type: "info" });
        return;
      }

      const timestamp = localDay();

      if (format === "xlsx") await downloadXLSX(table, `${filename}_${timestamp}.xlsx`, title);
      else if (format === "csv") downloadCSV(table, `${filename}_${timestamp}.csv`);
      else await downloadPDF(table, `${filename}_${timestamp}.pdf`, title);
      // У файл іде те, що показано: про решту записів кажемо прямо.
      if (total > table.rows.length)
        notify(tr("ExportButton.lyshe_pokazani", { shown: table.rows.length, total }), {
          type: "warning",
          autoHideDuration: 8000,
        });
    } catch (error) {
      console.error("Export error:", error);
      notify(tr("ExportButton.ne_vdalosia_sformuvaty_fail"), { type: "error" });
    } finally {
      setIsExporting(false);
      handleClose();
    }
  };

  if (!data || data.length === 0) {
    return null;
  }

  return (
    <>
      <Button
        aria-controls="export-menu"
        aria-haspopup="true"
        onClick={(event) => setAnchorEl(event.currentTarget)}
        startIcon={isExporting ? <CircularProgress size={20} /> : <FileDownloadIcon />}
        disabled={isExporting}
        variant="outlined"
        size="small"
      >
        {tr("ExportButton.eksport")}
      </Button>

      <Menu id="export-menu" anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
        <MenuItem onClick={() => runExport("xlsx")}>
          <ListItemIcon>
            <TableViewRoundedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Excel (.xlsx)</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => runExport("csv")}>
          <ListItemIcon>
            <DescriptionRoundedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>CSV</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => runExport("pdf")}>
          <ListItemIcon>
            <PictureAsPdfRoundedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>PDF</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};
