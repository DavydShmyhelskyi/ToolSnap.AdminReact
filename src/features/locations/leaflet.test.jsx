import { render } from "@testing-library/react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import { describe, expect, it } from "vitest";
import "./leafletIcons";

// Перевірка, що react-leaflet 5 працює з React 19: карта, плитки, маркер і хук useMap,
// якими користуються LocationMap та MapPicker.
const Zoom = ({ onZoom }) => {
  onZoom(useMap().getZoom());
  return null;
};

describe("react-leaflet", () => {
  it("зі сторінки можна піти, поки карта змінює масштаб", () => {
    const map = L.map(document.createElement("div")).setView([50.45, 30.52], 13);
    map._animatingZoom = true;
    map.remove();
    // Саме це запускає таймер Leaflet після закінчення анімації.
    expect(() => map._onZoomTransitionEnd()).not.toThrow();
  });

  it("створює карту з маркером і дає доступ до useMap", () => {
    let zoom = null;
    const { container } = render(
      <MapContainer center={[50.45, 30.52]} zoom={13} style={{ height: 200, width: 200 }}>
        <TileLayer url="https://tile.invalid/{z}/{x}/{y}.png" />
        <Marker position={[50.45, 30.52]} />
        <Zoom onZoom={(value) => (zoom = value)} />
      </MapContainer>,
    );

    expect(container.querySelector(".leaflet-container")).not.toBeNull();
    expect(container.querySelector(".leaflet-marker-icon")).not.toBeNull();
    expect(zoom).toBe(13);
  });
});
