import { useEffect, useState } from "react";
import { useDataProvider } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Box, Skeleton } from "@mui/material";
import { useVisible } from "../hooks/useVisible";
import { base64Of, blobQuery, filesQuery } from "./fileQueries";
import { tr } from "../i18n";

const MIME_BY_EXTENSION = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  bmp: "image/bmp",
};

const mimeFromName = (name = "") => MIME_BY_EXTENSION[name.split(".").pop()?.toLowerCase()] ?? "image/jpeg";

// Адреса blob живе, доки фото на екрані.
const useObjectUrl = (blob) => {
  const [shown, setShown] = useState({ blob: null, url: null });
  useEffect(() => {
    if (!blob) return undefined;
    const url = URL.createObjectURL(blob);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- адресу створює браузер, а не рендер
    setShown({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return shown.blob === blob ? shown.url : null;
};

/**
 * Файли сервер віддає лише з Bearer-токеном, тому <img src> напряму не
 * працює: тягнемо байти вручну й показуємо через blob-URL.
 *
 * fit="contain" — фото цілком (перегляд); типово кадр заповнює мініатюру.
 *
 * mode:
 *  - "blob" (типово) — ендпоінт віддає сам файл (напр. vehicle-photos/{id}/file);
 *  - "json" — ендпоінт віддає JSON з base64 (tool-photos/tool/{id}/files,
 *    photos-for-detection/session/{id}/files). Масив → беремо елемент index.
 */
export const AuthImage = ({
  path,
  alt = "",
  height = 120,
  radius = 8,
  fit = "cover",
  mode = "blob",
  index = 0,
  emptyLabel = tr("AuthImage.bez_foto"),
  onLoaded,
}) => {
  const dataProvider = useDataProvider();
  // Фото нижче видимої частини сторінки не тягнемо, доки до нього не догорнули.
  const [ref, visible] = useVisible("300px");
  const asList = mode === "json";
  const { data, isError } = useQuery({
    ...(asList ? filesQuery : blobQuery)(dataProvider, path),
    enabled: Boolean(path) && visible,
  });

  const items = asList && data ? (Array.isArray(data) ? data : [data]) : null;
  const base64 = base64Of(items?.[index]);
  const count = items ? items.length : data ? 1 : 0;
  useEffect(() => {
    if (count > 0) onLoaded?.(count);
    // onLoaded свідомо поза залежностями: інлайн-колбек інакше спрацьовував би щоразу.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, path]);

  // 204: фото немає.
  const blob = !asList && data?.size > 0 ? data : null;
  const objectUrl = useObjectUrl(blob);
  const url = asList ? base64 && `data:${mimeFromName(items[index].fileName)};base64,${base64}` : objectUrl;

  if (!path || isError || (data && !base64 && !blob)) {
    return (
      <Box
        sx={{
          height,
          borderRadius: `${radius}px`,
          bgcolor: "action.hover",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "text.secondary",
          fontSize: 12,
          textAlign: "center",
          px: 1,
        }}
      >
        {emptyLabel}
      </Box>
    );
  }

  if (!url)
    return <Skeleton ref={ref} variant="rectangular" height={height} sx={{ borderRadius: `${radius}px` }} />;

  return (
    <Box
      component="img"
      src={url}
      alt={alt}
      sx={{ width: "100%", height, objectFit: fit, borderRadius: `${radius}px`, display: "block" }}
    />
  );
};
