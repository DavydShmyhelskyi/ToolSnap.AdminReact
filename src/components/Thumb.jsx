import { useEffect, useRef, useState } from "react";
import { useDataProvider, useRecordContext } from "react-admin";
import { useQuery } from "@tanstack/react-query";
import { Avatar, Box } from "@mui/material";
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import BuildRoundedIcon from "@mui/icons-material/BuildRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";

// Зменшуємо одразу після завантаження: у пам'яті лишається мініатюра, а не повне фото з телефона.
const shrink = async (blob, size) => {
  const bitmap = await createImageBitmap(blob);
  const scale = Math.max(size / bitmap.width, size / bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const width = bitmap.width * scale;
  const height = bitmap.height * scale;
  canvas.getContext("2d").drawImage(bitmap, (size - width) / 2, (size - height) / 2, width, height);
  bitmap.close?.();
  return canvas.toDataURL("image/jpeg", 0.8);
};

// Фото просимо, лише коли рядок наблизився до видимої частини сторінки.
const useVisible = () => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    if (visible || !ref.current) return undefined;
    const observer = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && setVisible(true),
      { rootMargin: "150px" }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);
  return [ref, visible];
};

// Сервер віддає фото сесії чи інструмента списком (base64): беремо саме те, що в рядку.
const fromList = async (dataProvider, path, name) => {
  const files = await dataProvider.getResource(path);
  const file = files.find((f) => f.fileName === name) ?? files[0];
  const base64 = file?.content ?? file?.contentBase64;
  return new Blob(base64 ? [Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))] : []);
};

const KINDS = {
  sessionPhoto: { list: (id) => `photos-for-detection/session/${id}/files`, Icon: ImageRoundedIcon },
  toolPhoto: { list: (id) => `tool-photos/tool/${id}/files`, Icon: ImageRoundedIcon },
  tool: { path: (id) => `tool-photos/tool/${id}/cover`, Icon: BuildRoundedIcon },
  vehicle: { path: (id) => `vehicle-photos/vehicle/${id}/cover`, Icon: LocalShippingRoundedIcon },
};

/** Мініатюра інструмента чи техніки; без фото — значок. Назва поруч у рядку, тож alt порожній. */
export const Thumb = ({ kind = "tool", id, name, size = 36 }) => {
  const dataProvider = useDataProvider();
  const [ref, visible] = useVisible();
  const { path, list, Icon } = KINDS[kind];
  const { data } = useQuery({
    queryKey: ["cover", kind, id, name],
    queryFn: async () => {
      const blob = list ? await fromList(dataProvider, list(id), name) : await dataProvider.getBlob(path(id));
      return blob.size > 0 ? shrink(blob, size * 2) : null;
    },
    enabled: visible && Boolean(id),
    staleTime: 10 * 60_000,
    retry: false,
  });

  return (
    <Box ref={ref} sx={{
      width: size, height: size, borderRadius: "8px", overflow: "hidden", flexShrink: 0,
      display: "grid", placeItems: "center", bgcolor: "action.hover", color: "text.secondary",
    }}>
      {data
        ? <img src={data} alt="" width={size} height={size} style={{ display: "block" }} />
        : <Icon aria-hidden sx={{ fontSize: size * 0.55 }} />}
    </Box>
  );
};

// source — поле запису з ідентифікатором: у каталозі це сам запис, у видачах — toolId.
export const ThumbField = ({ kind, source = "id", size }) => {
  const record = useRecordContext();
  return record ? <Thumb kind={kind} id={record[source]} name={record.originalName} size={size} /> : null;
};

// Кольори аватарів: білий текст на кожному має контраст понад 4.5.
const AVATAR_COLORS = ["#b45309", "#0e6b85", "#6d28d9", "#15803d", "#be185d", "#4338ca", "#9f1239", "#475569"];

const hash = (text) => [...text].reduce((sum, ch) => (sum * 31 + ch.codePointAt(0)) >>> 0, 7);

/** Ініціали працівника; колір сталий для кожної людини. */
export const UserAvatar = ({ id, name = "", size = 32 }) => (
  <Avatar aria-hidden sx={{
    width: size, height: size, fontSize: size * 0.4, fontWeight: 700, color: "#fff",
    bgcolor: AVATAR_COLORS[hash(String(id ?? name)) % AVATAR_COLORS.length],
  }}>
    {name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]?.toUpperCase()).join("")}
  </Avatar>
);

export const UserNameField = () => {
  const record = useRecordContext();
  if (!record) return null;
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <UserAvatar id={record.id} name={record.fullName} size={28} />
      <span>{record.fullName}</span>
    </Box>
  );
};
