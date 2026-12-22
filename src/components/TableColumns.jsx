import { Tooltip, Typography } from "@mui/material";
import { useRecordContext } from "react-admin";

/**
 * Текст, що обрізається трикрапкою (обрізання — у темі) і показує повне
 * значення у підказці. Порожнє значення — приглушене «—», щоб пусті
 * клітинки не читались як дані.
 */
export const TruncatedTextField = (props) => {
  const { source, emptyText = "—" } = props;
  const record = useRecordContext(props);
  const value = record?.[source];

  if (value === null || value === undefined || value === "") {
    return (
      <Typography variant="body2" component="span" color="text.secondary">
        {emptyText}
      </Typography>
    );
  }

  const text = String(value);

  return (
    <Tooltip title={text} enterDelay={600}>
      <Typography variant="body2" component="span" noWrap>
        {text}
      </Typography>
    </Tooltip>
  );
};
