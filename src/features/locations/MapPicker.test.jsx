import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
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
