/* global process */
// Стискає опис API сервера (docs/openapi.json) до форм відповідей: src/test/api-schema.json.
//   npm run api:update                     з гілки master на GitHub
//   npm run api:update -- ../ToolSnap      із сусідньої теки сервера
import { readFile, writeFile } from "node:fs/promises";

const SOURCE = "https://raw.githubusercontent.com/DavydShmyhelskyi/ToolSnap.Server/master/docs/openapi.json";
const folder = process.argv[2];
const text = folder
  ? await readFile(`${folder}/docs/openapi.json`, "utf8")
  : await fetch(SOURCE).then((response) => {
      if (!response.ok) throw new Error(`${SOURCE}: ${response.status}`);
      return response.text();
    });
const api = JSON.parse(text);

// ToolDto, string, number, boolean, any; [] — масив, {} — словник, ? — може бути null.
const type = (schema) => {
  if (!schema) return "any";
  const mark = schema.nullable ? "?" : "";
  // Поруч із посиланням OpenAPI 3.0 не може написати nullable, тому null для нього допускаємо завжди.
  if (schema.$ref) return `${schema.$ref.split("/").pop()}?`;
  if (schema.allOf?.length === 1) return type(schema.allOf[0]) + mark;
  if (schema.type === "array") return `${type(schema.items)}[]${mark}`;
  if (schema.type === "integer" || schema.type === "number") return `number${mark}`;
  if (schema.type === "string" || schema.type === "boolean") return schema.type + mark;
  if (schema.type === "object" && typeof schema.additionalProperties === "object")
    return `${type(schema.additionalProperties)}{}${mark}`;
  return "any";
};

const routes = {};
for (const [path, methods] of Object.entries(api.paths))
  for (const [method, operation] of Object.entries(methods)) {
    const good = Object.entries(operation.responses).find(([status]) => status.startsWith("2"))?.[1];
    routes[`${method.toUpperCase()} ${path}`] = type(good?.content?.["application/json"]?.schema);
  }

const schemas = {};
for (const [name, schema] of Object.entries(api.components.schemas))
  schemas[name] = schema.enum
    ? schema.type === "string"
      ? "string"
      : "number"
    : Object.fromEntries(Object.entries(schema.properties ?? {}).map(([key, value]) => [key, type(value)]));

await writeFile("src/test/api-schema.json", JSON.stringify({ routes, schemas }, null, 1) + "\n");
console.log(`Маршрутів: ${Object.keys(routes).length}, форм: ${Object.keys(schemas).length}`);
