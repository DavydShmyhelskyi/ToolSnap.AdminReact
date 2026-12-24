import { expect, it } from "vitest";
import { deviceLabel } from "./device";

it("браузер показуємо словами, назву телефона — як є", () => {
  expect(
    deviceLabel(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36 Edg/143.0",
    ),
  ).toBe("Edge, Windows");
  expect(
    deviceLabel(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1 Version/19.0 Safari/604.1",
    ),
  ).toBe("Safari, iPhone");
  expect(deviceLabel("Pixel 9")).toBe("Pixel 9");
  expect(deviceLabel(null)).toBeNull();
});
