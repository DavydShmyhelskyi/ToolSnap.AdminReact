import { tr } from "../i18n";

// Сервер зберігає назви довідників малими літерами («dewalt dcd778», «осцпв»). Тут — як їх
// показувати людині. Ті самі правила в застосунку: ToolSnap.Flutter/lib/utils/names.dart.
const KNOWN = {
  dewalt: "DeWalt",
  jcb: "JCB",
  man: "MAN",
  daf: "DAF",
  bmw: "BMW",
  iveco: "IVECO",
  stihl: "STIHL",
  "mercedes-benz": "Mercedes-Benz",
  "black+decker": "Black+Decker",
  "oleo-mac": "Oleo-Mac",
  краз: "КрАЗ",
  kraz: "KrAZ",
  осцпв: "ОСЦПВ",
  каско: "КАСКО",
  то: "ТО",
  vin: "VIN",
  gps: "GPS",
};
// Короткі слова, які не є позначенням серії.
const WORDS = new Set(["set", "pro", "max", "kit"]);
const GENERIC = /\s*\(generic\)$/;

const first = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// Тип, категорія, статус, документ: перша літера велика, абревіатури — теж.
export const prettyTitle = (title) => {
  const text = String(title ?? "").trim();
  if (GENERIC.test(text)) return tr("names.generic_model", { name: prettyTitle(text.replace(GENERIC, "")) });
  return first(
    text
      .split(" ")
      .map((word) => KNOWN[word] ?? word)
      .join(" "),
  );
};

// Бренд і модель: «DeWalt DCD778», «Bosch GSB 18V-55», «Ford Transit».
export const prettyModel = (title) => {
  const text = String(title ?? "").trim();
  if (text === "generic") return tr("names.generic_brand");
  // Великі літери вже є — назву ввели чи переклали навмисно.
  if (/\p{Lu}/u.test(text)) return text;
  if (GENERIC.test(text)) return prettyTitle(text);
  return first(
    text
      .split(" ")
      .map((word) => {
        if (KNOWN[word]) return KNOWN[word];
        if (/^(?=.*\d)[a-z\d./-]+$/.test(word)) return word.toUpperCase();
        if (!/^[a-z]+$/.test(word)) return word;
        return word.length <= 3 && !WORDS.has(word) ? word.toUpperCase() : first(word);
      })
      .join(" "),
  );
};
