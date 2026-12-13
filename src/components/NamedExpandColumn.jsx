import { useEffect, useRef } from "react";
import { tr } from "../i18n";

// react-admin лишає заголовок колонки розкривання без назви (кнопка «розкрити все» в ньому
// прихована від скрінрідера) і не має параметра, щоб її задати, тож назву дописуємо самі.
export const NamedExpandColumn = ({ children }) => {
  const ref = useRef(null);
  useEffect(() => {
    const name = () =>
      ref.current.querySelectorAll("th.RaDatagrid-expandHeader").forEach((header) => {
        if (header.querySelector("[data-export]")) return;
        const label = document.createElement("span");
        label.dataset.export = "skip";
        label.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)";
        label.textContent = tr("columns.details");
        header.appendChild(label);
      });
    name();
    const observer = new MutationObserver(name);
    observer.observe(ref.current, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
  return <div ref={ref}>{children}</div>;
};
