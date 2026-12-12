import { useEffect } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-admin", () => ({
  useTranslate: () => (key) => key,
}));

// Фото вантажаться з токеном; тут лише повідомляємо, що в події три фото.
vi.mock("../AuthImage", () => ({
  AuthImage: ({ onLoaded }) => {
    useEffect(() => onLoaded?.(3), [onLoaded]);
    return <img alt="" />;
  },
}));

import { TracePhotoPanel } from "./AssetTrace";

describe("Перегляд фото події", () => {
  it("кнопки закрити, попереднє й наступне мають назви", async () => {
    const { container } = render(<TracePhotoPanel path="photos/1" />);

    fireEvent.click(container.querySelector("img").parentElement);

    expect(await screen.findByRole("button", { name: "toolsnap.trace.closePhoto" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "toolsnap.trace.previousPhoto" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "toolsnap.trace.nextPhoto" })).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "toolsnap.trace.detectionPhoto" })).toBeInTheDocument();
  });
});
