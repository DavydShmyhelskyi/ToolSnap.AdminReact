// Схеми для тестів імпорту: ті самі поля, що віддає сервер (GET import/schemas).
export const limits = { maxRows: 5, maxFileMegabytes: 1 };

export const toolsSchema = {
  type: "tools",
  title: "Інструменти",
  keyColumn: "serialNumber",
  canUpdate: true,
  columns: [
    {
      key: "toolType",
      title: "Тип",
      required: true,
      kind: "choice",
      example: "Шуруповерт",
      help: "Тип з довідника.",
      choices: ["дриль", "шуруповерт"],
    },
    {
      key: "status",
      title: "Статус",
      required: true,
      kind: "choice",
      example: "доступний",
      help: "Статус з довідника.",
      choices: ["доступний", "на ремонті"],
    },
    {
      key: "serialNumber",
      title: "Серійний номер",
      required: false,
      kind: "text",
      example: "SN-1",
      help: "За ним знаходимо наявний інструмент.",
    },
    {
      key: "price",
      title: "Ціна придбання, ₴",
      required: false,
      kind: "number",
      example: "3200",
      help: "Лише число.",
    },
    { key: "active", title: "Активний", required: false, kind: "bool", example: "так", help: "так або ні." },
  ],
};

export const workersSchema = {
  type: "workers",
  title: "Працівники",
  keyColumn: "username",
  canUpdate: true,
  columns: [
    {
      key: "fullName",
      title: "ПІБ",
      required: true,
      kind: "text",
      example: "Іваненко П.",
      help: "Повне ім'я.",
    },
    {
      key: "username",
      title: "Логін",
      required: true,
      kind: "text",
      example: "ivanenko",
      help: "Унікальний логін.",
    },
  ],
};

export const locationsSchema = {
  type: "locations",
  title: "Локації",
  keyColumn: "name",
  canUpdate: true,
  columns: [
    { key: "name", title: "Назва", required: true, kind: "text", example: "Склад", help: "Унікальна назва." },
    {
      key: "address",
      title: "Адреса",
      required: false,
      kind: "text",
      example: "Київ, Хрещатик 1",
      help: "Адреса.",
    },
    { key: "latitude", title: "Широта", required: false, kind: "number", example: "50.5", help: "Градуси." },
    {
      key: "longitude",
      title: "Довгота",
      required: false,
      kind: "number",
      example: "30.4",
      help: "Градуси.",
    },
  ],
};
