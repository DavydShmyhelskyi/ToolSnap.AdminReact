import schema from "./api-schema.json" with { type: "json" };

// Звіряє підроблену відповідь зі справжнім API (scripts/update-api-schema.mjs). Помилка — зайве поле, не той тип
// чи маршрут, якого на сервері немає. Пропущене поле — не помилка: тест пише лише те, що йому потрібно.

const routes = Object.entries(schema.routes).map(([name, type]) => {
  const [method, path] = name.split(" ");
  const parts = path.split("/");
  return { method, parts, type, fixed: parts.filter((part) => !part.startsWith("{")).length };
});

const findRoute = (method, path) => {
  const parts = `/${path.replace(/^\//, "")}`.split("/");
  return routes
    .filter(
      (route) =>
        route.method === method &&
        route.parts.length === parts.length &&
        route.parts.every((part, i) => part.startsWith("{") || part.toLowerCase() === parts[i].toLowerCase()),
    )
    .sort((a, b) => b.fixed - a.fixed)[0];
};

const check = (value, type, where, errors) => {
  if (type === "any" || value === undefined) return;
  if (value === null) {
    if (!type.endsWith("?")) errors.push(`${where}: null, а сервер завжди дає ${type}`);
    return;
  }
  const plain = type.replace(/\?$/, "");
  if (plain.endsWith("[]")) {
    if (!Array.isArray(value)) errors.push(`${where}: має бути масив`);
    else value.forEach((item, i) => check(item, plain.slice(0, -2), `${where}[${i}]`, errors));
    return;
  }
  if (plain.endsWith("{}")) {
    for (const [key, item] of Object.entries(value))
      check(item, plain.slice(0, -2), `${where}.${key}`, errors);
    return;
  }
  const shape = schema.schemas[plain] ?? plain;
  if (typeof shape === "string") {
    if (typeof value !== shape) errors.push(`${where}: ${typeof value}, а сервер дає ${shape}`);
    return;
  }
  if (typeof value !== "object" || Array.isArray(value)) {
    errors.push(`${where}: має бути ${plain}`);
    return;
  }
  for (const [key, item] of Object.entries(value))
    if (key in shape) check(item, shape[key], `${where}.${key}`, errors);
    else errors.push(`${where}.${key}: такого поля в ${plain} немає`);
};

/** Розбіжності підробленої відповіді з API; порожній масив — усе гаразд. */
export const contractErrors = (method, path, json) => {
  const route = findRoute(method, path);
  if (!route) return [`${method} ${path}: такого маршруту на сервері немає`];
  const errors = [];
  if (json !== undefined) check(json, route.type, `${method} ${path}`, errors);
  return errors;
};
