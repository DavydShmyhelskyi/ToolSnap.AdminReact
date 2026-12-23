import { render } from "@testing-library/react";
import L from "leaflet";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LocationMapView } from "./LocationMap";

const point = (latitude) => ({ id: "l1", name: "Склад", latitude, longitude: 30.5 });

describe("карта локацій", () => {
  afterEach(() => vi.restoreAllMocks());

  it("підганяє межі за новими точками, а не за кожним перемальовуванням", () => {
    const fit = vi.spyOn(L.Map.prototype, "fitBounds");
    const { rerender } = render(<LocationMapView locations={[point(50.1)]} />);
    const first = fit.mock.calls.length;
    rerender(<LocationMapView locations={[point(50.1)]} />);
    expect(fit).toHaveBeenCalledTimes(first);
    rerender(<LocationMapView locations={[point(50.2)]} />);
    expect(fit).toHaveBeenCalledTimes(first + 1);
  });
});
