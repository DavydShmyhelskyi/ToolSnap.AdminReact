import { describe, expect, it } from "vitest";
import { labelsDocument, toolQr } from "./toolLabels";

const id = "0f8fad5b-d9cb-469f-a165-70867728950e";
const cells = (doc) => doc.content[0].table.body.flat();

describe("QR-наліпки", () => {
  it("у коді той самий рядок, який розбирає застосунок", () => {
    // Такий самий приклад перевіряє ToolSnap.Flutter/test/utils/tool_qr_test.dart.
    expect(toolQr(id)).toBe("TOOLSNAP:TOOL:0F8FAD5B-D9CB-469F-A165-70867728950E");
  });

  it("друк продовжується з першого вільного місця, рядки по три", () => {
    const doc = labelsDocument([{ id, title: "Bosch", serial: "BOS-1" }], 4);

    expect(doc.content[0].table.body.map((row) => row.length)).toEqual([3, 3]);
    expect(cells(doc).findIndex((cell) => cell.columns)).toBe(4);
  });
});
