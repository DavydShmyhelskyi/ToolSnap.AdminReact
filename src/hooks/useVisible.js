import { useEffect, useState } from "react";

/** [ref, visible]: visible стає true, коли елемент наблизився до видимої частини сторінки, і таким лишається. */
export const useVisible = (margin = "150px") => {
  // Елемент у стані, а не в ref: він може з'явитися вже після першого рендера (спершу «без фото», потім фото).
  const [element, setElement] = useState(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    if (visible || !element) return undefined;
    const observer = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && setVisible(true),
      { rootMargin: margin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [visible, element, margin]);
  return [setElement, visible];
};
