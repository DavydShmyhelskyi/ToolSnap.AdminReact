import { useEffect, useRef, useState } from "react";

/** [ref, visible]: visible стає true, коли елемент наблизився до видимої частини сторінки, і таким лишається. */
export const useVisible = (margin = "150px") => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    if (visible || !ref.current) return undefined;
    const observer = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && setVisible(true),
      { rootMargin: margin }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible, margin]);
  return [ref, visible];
};
