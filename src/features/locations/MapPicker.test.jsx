import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import L from "leaflet";
import { MapPicker } from "./MapPicker";

describe("MapPicker: пошук за адресою", () => {
  afterEach(() => vi.restoreAllMocks());

  it("після вибору результату передає координати й заповнює адресу", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => [
        {
          place_id: 1,
          lat: "50.4501",
          lon: "30.5234",
          display_name: "22, Хрещатик, Київ, Україна",
          address: { road: "Хрещатик", house_number: "22", city: "Київ" },
        },
      ],
    });
    const onCoordinateSelect = vi.fn();
    const onAddressUpdate = vi.fn();
    render(<MapPicker onCoordinateSelect={onCoordinateSelect} onAddressUpdate={onAddressUpdate} />);

    fireEvent.change(screen.getByLabelText("Пошук за адресою"), { target: { value: "Хрещатик 22" } });
    fireEvent.click(screen.getByRole("button", { name: "Знайти" }));
    fireEvent.click(await screen.findByText("22, Хрещатик, Київ, Україна"));

    await waitFor(() => expect(onAddressUpdate).toHaveBeenCalledWith("Хрещатик 22, Київ"));
    expect(onCoordinateSelect).toHaveBeenCalledWith({ latitude: 50.4501, longitude: 30.5234 });
  });
});

describe("MapPicker: клік по карті", () => {
  afterEach(() => vi.restoreAllMocks());

  const setup = () => {
    const answers = [];
    vi.spyOn(globalThis, "fetch").mockImplementation(
      () =>
        new Promise((resolve) => {
          answers.push((address) => resolve({ ok: true, json: async () => ({ address }) }));
        }),
    );
    const onAddressUpdate = vi.fn();
    const { container } = render(
      <MapPicker onCoordinateSelect={vi.fn()} onAddressUpdate={onAddressUpdate} />,
    );
    const click = () =>
      fireEvent.click(container.querySelector(".leaflet-container"), { clientX: 5, clientY: 5 });
    return { answers, onAddressUpdate, click };
  };
  const idle = () => waitFor(() => expect(screen.queryByRole("progressbar")).toBeNull());

  it("точка без вулиці не стирає введену адресу", async () => {
    const { answers, onAddressUpdate, click } = setup();
    click();
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    answers[0]({ village: "Поле" });
    await idle();
    expect(onAddressUpdate).not.toHaveBeenCalled();
  });

  it("пізня відповідь для попередньої точки не перекриває адресу останньої", async () => {
    const { answers, onAddressUpdate, click } = setup();
    click();
    click();
    answers[1]({ road: "Друга", city: "Київ" });
    await waitFor(() => expect(onAddressUpdate).toHaveBeenCalledWith("Друга, Київ"));
    answers[0]({ road: "Перша", city: "Київ" });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(onAddressUpdate).toHaveBeenCalledTimes(1);
  });

  it("клік лишає масштаб, який людина виставила сама", async () => {
    let map;
    const setView = L.Map.prototype.setView;
    vi.spyOn(L.Map.prototype, "setView").mockImplementation(function (...args) {
      map = this;
      return setView.apply(this, args);
    });
    vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true, json: async () => ({}) });
    const Form = () => {
      const [point, setPoint] = useState({ latitude: 50.45, longitude: 30.52 });
      return <MapPicker {...point} onCoordinateSelect={setPoint} onAddressUpdate={vi.fn()} />;
    };
    const { container } = render(<Form />);
    map.setZoom(18, { animate: false });
    fireEvent.click(container.querySelector(".leaflet-container"), { clientX: 5, clientY: 5 });
    await idle();
    expect(map.getZoom()).toBe(18);
  });
});
