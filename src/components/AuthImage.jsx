import { useEffect, useState } from "react";
import { Box, Skeleton } from "@mui/material";
import { tokenManager } from "../utils/tokenManager";
import { showcaseHeaders } from "../features/showcase/showcase";
import { API_URL } from "../config";
import { tr } from "../i18n";

const MIME_BY_EXTENSION = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  bmp: "image/bmp",
};

const mimeFromName = (name = "") =>
  MIME_BY_EXTENSION[name.split(".").pop()?.toLowerCase()] ?? "image/jpeg";

/**
 * Файли сервер віддає лише з Bearer-токеном, тому <img src> напряму не
 * працює: тягнемо байти вручну й показуємо через blob-URL.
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
  mode = "blob",
  index = 0,
  emptyLabel = tr("AuthImage.bez_foto"),
  onLoaded,
}) => {
  // Один стан на результат: у ньому лежить і шлях, з якого його отримано.
  // Поки loaded.path !== path — показуємо скелет, тому скидати стан
  // синхронно в ефекті не потрібно.
  const [loaded, setLoaded] = useState({ path: null, url: null, failed: false });

  useEffect(() => {
    if (!path) return undefined;

    let objectUrl = null;
    let cancelled = false;

    const load = async () => {
      try {
        const token = await tokenManager.ensureAccessToken();
        const response = await fetch(`${API_URL}/${path}`, {
          headers: { Authorization: `Bearer ${token}`, ...showcaseHeaders() },
        });

        if (!response.ok) throw new Error("not ok");

        if (mode === "json") {
          const payload = await response.json();
          const items = Array.isArray(payload) ? payload : [payload];
          const item = items[index];
          // Сервер називає поле по-різному: content (byte[]) або contentBase64.
          const base64 = item?.content ?? item?.contentBase64;

          if (!base64) throw new Error("no content");

          if (!cancelled) {
            setLoaded({
              path,
              url: `data:${mimeFromName(item.fileName)};base64,${base64}`,
              failed: false,
            });
            onLoaded?.(items.length);
          }
          return;
        }

        const blob = await response.blob();
        // 204: фото немає.
        if (blob.size === 0) throw new Error("no content");
        objectUrl = URL.createObjectURL(blob);

        if (!cancelled) {
          setLoaded({ path, url: objectUrl, failed: false });
          onLoaded?.(1);
        }
      } catch {
        if (!cancelled) setLoaded({ path, url: null, failed: true });
      }
    };

    load();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    // onLoaded свідомо поза залежностями: інлайн-колбек інакше перезапускав би запит.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, mode, index]);

  const ready = loaded.path === path;
  const url = ready ? loaded.url : null;

  if (!path || (ready && loaded.failed)) {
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

  if (!url) return <Skeleton variant="rectangular" height={height} sx={{ borderRadius: `${radius}px` }} />;

  return (
    <Box
      component="img"
      src={url}
      alt={alt}
      sx={{ width: "100%", height, objectFit: "cover", borderRadius: `${radius}px`, display: "block" }}
    />
  );
};
