import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useViewMode, VIEW_CARDS, VIEW_LIST } from "./useViewMode";

// jsdom не має matchMedia: підставляємо «ширину екрана».
const setWidth = (width) => {
  window.matchMedia = vi.fn((query) => {
    const max = Number(/max-width:\s*([\d.]+)px/.exec(query)?.[1] ?? Infinity);
    return {
      matches: width <= max,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    };
  });
};

describe("вигляд списку (U7)", () => {
  afterEach(() => {
    window.localStorage.clear();
    delete window.matchMedia;
  });

  it("на широкому екрані — таблиця або вибір користувача", () => {
    setWidth(1280);
    const { result } = renderHook(() => useViewMode("tools-test"));

    expect(result.current[0]).toBe(VIEW_LIST);
    act(() => result.current[1](VIEW_CARDS));
    expect(result.current[0]).toBe(VIEW_CARDS);
  });

  it("на телефоні (390 px) — картки, і вибір для широкого екрана не губиться", () => {
    window.localStorage.setItem("toolsnap.view.tools-test", VIEW_LIST);
    setWidth(390);
    const { result } = renderHook(() => useViewMode("tools-test"));

    expect(result.current[0]).toBe(VIEW_CARDS);
    expect(result.current[2]).toBe(true);
    expect(window.localStorage.getItem("toolsnap.view.tools-test")).toBe(VIEW_LIST);
  });
});
