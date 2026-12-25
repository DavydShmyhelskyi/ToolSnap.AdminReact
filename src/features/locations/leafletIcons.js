import L from "leaflet";
import icon2x from "leaflet/dist/images/marker-icon-2x.png";
import icon from "leaflet/dist/images/marker-icon.png";
import shadow from "leaflet/dist/images/marker-shadow.png";

// Позначки входять у збірку: з чужого CDN вони не завантажилися б там, де його закрито.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconRetinaUrl: icon2x, iconUrl: icon, shadowUrl: shadow });

// Leaflet завершує зміну масштабу за таймером і не скасовує його, коли карту прибрано зі сторінки: таймер звертався б до
// елемента, якого вже немає.
L.Map.addInitHook("on", "unload", function () {
  this._animatingZoom = false;
});
