import { describe, expect, it } from "vitest";
import { readVisibleTable } from "./exportUtils";

// Другорядні колонки на вузькому екрані приховані стилями, але експорт має їх містити.
describe("Експорт таблиці", () => {
  it("бере й приховану колонку, з тим самим написанням підпису; службові пропускає", () => {
    document.body.innerHTML = `<table><thead><tr>
      <th style="text-transform: uppercase">Номер</th><th style="display: none">Тип</th><th><span data-export="skip">Дії</span></th>
    </tr></thead><tbody><tr><td>1</td><td>дриль</td><td><button></button></td></tr></tbody></table>`;

    expect(readVisibleTable().headers).toEqual(["Номер", "Тип"]);
  });

  it("дата, показана без секунд, в експорт іде повною", () => {
    document.body.innerHTML = `<table><thead><tr><th>Коли</th></tr></thead><tbody><tr>
      <td><span data-export-value="12.12.2026, 18:37:04">12.12.2026, 18:37</span></td></tr></tbody></table>`;

    expect(readVisibleTable().rows).toEqual([["12.12.2026, 18:37:04"]]);
  });
});
