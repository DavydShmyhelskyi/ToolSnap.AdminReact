import { developerCompany, leaveIfChanged } from "../features/developer/company";
import { leaveIfEnded, showcaseHeaders } from "../features/showcase/showcase";
import { tokenManager } from "../utils/tokenManager";
import { API_URL } from "../config";
import { ATTENTION_SUBJECTS, needsAttention } from "../utils/attention";
import { dictName, errorText, tr } from "../i18n";
import { prettyModel, prettyTitle } from "../utils/names";
import { toServer } from "./toServer";

// Заголовки авторизації. Для FormData Content-Type не ставимо — браузер
// додасть його сам разом із boundary.
const getAuthHeaders = (isFormData = false) => {
  const token = tokenManager.getAccessToken();
  const headers = {};

  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const company = developerCompany();
  if (company) headers["X-Developer-Company"] = company.companyId;
  return { ...headers, ...showcaseHeaders() };
};

// «Failed to fetch» людині нічого не каже: обрив зв'язку називаємо своїми словами.
const send = (url, options) =>
  fetch(url, options).catch((error) => {
    if (error?.name === "AbortError") throw error;
    throw Object.assign(new Error(tr("tokenManager.server_nedostupnyi")), { networkError: true });
  });

// Запит з одноразовим оновленням токена при 401.
export const fetchWithRetry = async (url, options = {}) => {
  const isFormData = options.body instanceof FormData;
  leaveIfChanged();
  // Після перезавантаження сторінки токена ще немає: чекаємо на нього, а не йдемо по 401 кожним запитом.
  if (!tokenManager.getAccessToken()) await tokenManager.ensureAccessToken().catch(() => {});

  let response = await send(url, {
    ...options,
    headers: {
      ...options.headers,
      ...getAuthHeaders(isFormData),
    },
  });

  if (response.status === 401) {
    try {
      await tokenManager.refreshAccessToken();

      response = await send(url, {
        ...options,
        headers: {
          ...options.headers,
          ...getAuthHeaders(isFormData),
        },
      });
    } catch (error) {
      if (error?.networkError) throw error;
      throw Object.assign(new Error(tr("dataProvider.session_ended")), { status: 401 });
    }
  }

  await leaveIfEnded(response);
  return response;
};

// react-admin вимагає поле id у кожному записі. Частина звітних ендпоінтів
// сервера повертає агреговані рядки без id — добудовуємо його тут.
// Системні записи довідників показуємо мовою панелі (за ідентифікатором); записи компаній — як введені.
const DICTIONARIES = new Set([
  "tool-types",
  "tool-subtypes",
  "tool-statuses",
  "location-types",
  "vehicle-categories",
  "vehicle-statuses",
  "vehicle-document-types",
  // Службові моделі «тип (generic)»; назви компаній сервер не перекладає.
  "models",
  "vehicle-models",
  "brands",
  "vehicle-brands",
]);

// Бренди й моделі: «dewalt dcd778» показуємо як «DeWalt DCD778».
const PRODUCT_NAMES = new Set(["models", "vehicle-models", "brands", "vehicle-brands"]);

// Службові довідники сервера: їхні назви — ключі (take, front), а не текст для людини.
const SERVICE_TITLES = {
  "action-types": { take: "actionType.take", return: "actionType.return" },
  "photo-types": { front: "photoSide.front", back: "photoSide.back" },
};

const normalizeRecords = (resource, data) => {
  if (!Array.isArray(data)) return data;

  const service = SERVICE_TITLES[resource];
  if (service) {
    return data.map((row) => ({
      ...row,
      canonicalTitle: row.title,
      title: service[row.title] ? tr(service[row.title]) : row.title,
    }));
  }

  if (DICTIONARIES.has(resource)) {
    const pretty = PRODUCT_NAMES.has(resource) ? prettyModel : prettyTitle;
    return data.map((row) => ({
      ...row,
      canonicalTitle: row.title,
      title: pretty(dictName(row.id, row.title)),
    }));
  }

  if (resource === "overdue-report") {
    // Звіт згрупований по працівнику: ключ — userId.
    return data.map((row) => ({ ...row, id: row.id ?? row.userId }));
  }

  if (resource === "tool-valuations/liabilities") {
    // Віртуальне поле для фільтра «Потребує уваги» та дзвіночка.
    return data.map((row) => ({
      ...row,
      needsAttention: Boolean(row.hasPendingClaim) || row.status === "DamageReported",
    }));
  }

  return data;
};

// Сервер ігнорує фільтри (а пагінацію підтримує лише на /tools,
// /tool-assignments, /detected-tools). Тому коли фільтр активний — тягнемо
// повний список і фільтруємо/сортуємо/ріжемо сторінку на клієнті.
const matchesFilter = (record, filter) =>
  Object.entries(filter).every(([key, value]) => {
    if (value === undefined || value === null || value === "") return true;

    // q — вільний пошук по всіх текстових полях запису
    if (key === "q") {
      const needle = String(value).toLowerCase();
      return Object.values(record).some((v) => typeof v === "string" && v.toLowerCase().includes(needle));
    }

    // Віртуальний фільтр стану видачі: сервер такого поля не має.
    if (key === "state") {
      if (value === "returned") return Boolean(record.returnedAt) && !record.cancelledAt;
      if (value === "overdue") return !record.returnedAt && Boolean(record.isOverdue);
      if (value === "issued") return !record.returnedAt;
      return true;
    }

    // Ключ, якого в записі немає (напр. plate у /vehicles/search), — це
    // серверний фільтр: клієнту тут нічого перевіряти.
    if (!(key in record)) return true;

    const actual = record[key];
    if (typeof actual === "string" && typeof value === "string" && value.length > 2) {
      return actual.toLowerCase().includes(value.toLowerCase());
    }
    return actual === value;
  });

const applyClientSide = (data, params) => {
  let rows = data;

  if (params.filter && Object.keys(params.filter).length > 0) {
    rows = rows.filter((record) => matchesFilter(record, params.filter));
  }

  if (params.sort?.field) {
    const { field, order } = params.sort;
    const direction = order === "DESC" ? -1 : 1;
    rows = [...rows].sort((a, b) => {
      const left = a[field];
      const right = b[field];
      if (left === right) return 0;
      if (left === null || left === undefined) return 1;
      if (right === null || right === undefined) return -1;
      return left > right ? direction : -direction;
    });
  }

  const total = rows.length;

  if (params.pagination) {
    const { page, perPage } = params.pagination;
    rows = rows.slice((page - 1) * perPage, page * perPage);
  }

  return { rows, total };
};

// Списки, які панель підкачує порціями: пошук, фільтри, сортування й порцію рахує сервер.
const CHUNKED = new Set([
  "tools",
  "tool-assignments",
  "vehicles",
  "users",
  "photo-sessions",
  "vehicle-assignments",
  "fuel-logs",
  "tool-transfers",
  "vehicle-transfers",
  "detected-tools",
]);

// Списки, де сервер віддає лише названі записи (?ids=…): для підписів цілий список не читаємо.
const BY_IDS = new Set(["photo-sessions", "tools"]);
// Адреса запиту не безмежна: довгий перелік ділимо.
const IDS_AT_ONCE = 100;

const rangeTotal = (response) => {
  const match = response.headers.get("Content-Range")?.match(/\/(\d+)/);
  return match ? parseInt(match[1], 10) : null;
};

// Діалоги чекають на { ok, message }: обрив зв'язку для них — така сама відмова, а не виняток, після
// якого кнопка лишалася заблокованою без жодного слова.
const sendOrRefuse = async (url, options) => {
  try {
    return { response: await fetchWithRetry(url, options) };
  } catch (error) {
    // Кінець сесії обробляє react-admin: веде на вхід.
    if (error?.status === 401) throw error;
    return { refusal: { ok: false, status: 0, data: null, message: tr("tokenManager.server_nedostupnyi") } };
  }
};

// Відмова під час читання: пояснення сервера (4xx) або просте «не вдалося завантажити». Код лишається
// для queryClient: 4xx повторювати марно. Не `status`: на нього react-admin відповідає виходом із сесії.
const loadError = async (response) => {
  const reason = response.status < 500 ? errorText(await response.text().catch(() => "")) : "";
  return Object.assign(new Error(reason || tr("dataProvider.ne_vdalosia_zavantazhyty_dani")), {
    httpStatus: response.status,
  });
};

const dataProvider = {
  // Порція довільного списку: { rows, total }.
  getChunk: async (path, params, from, take) => {
    const url = new URL(`${API_URL}/${path}`, window.location.origin);
    Object.entries(params ?? {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") url.searchParams.append(key, value);
    });
    url.searchParams.append("_from", from);
    url.searchParams.append("_take", take);
    const response = await fetchWithRetry(url.toString(), { method: "GET", credentials: "omit" });
    if (!response.ok) throw await loadError(response);
    const rows = await response.json();
    return { rows, total: rangeTotal(response) ?? from + rows.length };
  },

  getList: async (resource, params) => {
    // API_URL може бути відносним (/api) — тоді адреса будується від сторінки.
    const url = new URL(`${API_URL}/${resource}`, window.location.origin);
    const hasFilter = params.filter && Object.keys(params.filter).length > 0;

    // Позначки «потребує уваги» приєднуються тут, тож такий список береться повністю.
    if (CHUNKED.has(resource) && params.pagination && !params.filter?.attention) {
      const { page, perPage } = params.pagination;
      const { rows, total } = await dataProvider.getChunk(
        resource,
        {
          ...params.filter,
          ...(params.sort?.field ? { _sort: params.sort.field, _order: params.sort.order } : {}),
        },
        (page - 1) * perPage,
        perPage,
      );
      return { data: normalizeRecords(resource, rows), total };
    }

    // З активним фільтром пагінацію серверу не надсилаємо — інакше він
    // віддасть сторінку ДО фільтрації.
    if (params.filter?.attention) {
      // Без цього сервер віддав би лише 500 останніх видач, і давніші позначки зникли б зі списку.
      url.searchParams.append("_take", 5000);
    } else if (params.pagination && !hasFilter) {
      url.searchParams.append("_start", (params.pagination.page - 1) * params.pagination.perPage);
      url.searchParams.append("_end", params.pagination.page * params.pagination.perPage);
    }

    if (params.filter) {
      Object.keys(params.filter).forEach((key) => {
        url.searchParams.append(key, params.filter[key]);
      });
    }

    if (params.sort) {
      url.searchParams.append("_sort", params.sort.field);
      url.searchParams.append("_order", params.sort.order);
    }

    const response = await fetchWithRetry(url.toString(), {
      method: "GET",
      credentials: "omit",
    });

    if (!response.ok) {
      throw await loadError(response);
    }

    let data = normalizeRecords(resource, await response.json());

    // «Потребує уваги»: сервер позначки віддає окремо, тому тут їх приєднуємо.
    if (params.filter?.attention && ATTENTION_SUBJECTS[resource]) {
      const flags = await fetchWithRetry(`${API_URL}/attention-flags?open=true`, {
        method: "GET",
        credentials: "omit",
      });
      if (!flags.ok) throw await loadError(flags);
      const ids = needsAttention(await flags.json(), ATTENTION_SUBJECTS[resource]);
      data = data.filter((record) => ids.has(record.id));
    }

    // Якщо сервер прислав Content-Range — він уже порізав сторінку сам.
    const contentRange = response.headers.get("Content-Range");
    const match = contentRange ? contentRange.match(/\/(\d+)/) : null;

    if (match && !hasFilter) {
      return { data, total: parseInt(match[1], 10) };
    }

    const { rows, total } = applyClientSide(Array.isArray(data) ? data : [], params);
    return { data: rows, total };
  },

  getOne: async (resource, params) => {
    const response = await fetchWithRetry(`${API_URL}/${resource}/${params.id}`, {
      method: "GET",
      credentials: "omit",
    });

    if (!response.ok) throw new Error(tr("dataProvider.ne_vdalosia_zavantazhyty_zapys"));

    return { data: await response.json() };
  },

  // Сервер не має batch-ендпоінта за списком id, тому тягнемо весь ресурс і
  // фільтруємо на клієнті (так само працює кожен ReferenceField).
  getMany: async (resource, params) => {
    const read = async (query) => {
      const response = await fetchWithRetry(`${API_URL}/${resource}${query}`, {
        method: "GET",
        credentials: "omit",
      });
      if (!response.ok) throw new Error(tr("dataProvider.ne_vdalosia_zavantazhyty_zapysy"));
      return response.json();
    };

    let found;
    if (BY_IDS.has(resource)) {
      const parts = [];
      for (let i = 0; i < params.ids.length; i += IDS_AT_ONCE)
        parts.push(params.ids.slice(i, i + IDS_AT_ONCE));
      found = (
        await Promise.all(parts.map((ids) => read(`?${new URLSearchParams(ids.map((id) => ["ids", id]))}`)))
      ).flat();
    } else {
      found = await read("");
    }
    const data = normalizeRecords(resource, found);

    const filteredData = Array.isArray(data) ? data.filter((item) => params.ids.includes(item.id)) : [data];

    return { data: filteredData };
  },

  create: async (resource, params) => {
    const options = {
      method: "POST",
      credentials: "omit",
    };

    if (params.data instanceof FormData) {
      // Для FormData додаємо лише Authorization (Content-Type ставить браузер).
      const token = tokenManager.getAccessToken();
      options.headers = {};
      if (token) {
        options.headers["Authorization"] = `Bearer ${token}`;
      }
      options.body = params.data;
    } else {
      options.body = JSON.stringify(toServer(resource, params.data));
    }

    const response = await fetchWithRetry(`${API_URL}/${resource}`, options);

    if (!response.ok) {
      const error = errorText(await response.text());
      throw new Error(tr("dataProvider.ne_vdalosia_stvoryty_zapys", { error }));
    }

    return { data: await response.json() };
  },

  update: async (resource, params) => {
    const response = await fetchWithRetry(`${API_URL}/${resource}/${params.id}`, {
      method: "PUT",
      credentials: "omit",
      body: JSON.stringify(toServer(resource, params.data)),
    });

    if (!response.ok) {
      const error = errorText(await response.text());
      throw new Error(tr("dataProvider.ne_vdalosia_zberehty_zapys", { error }));
    }

    const saved = await response.json();
    // Статус техніки сервер змінює окремою дією, а в самому записі його мовчки пропускає.
    const status = params.data?.vehicleStatusId;
    if (resource === "vehicles" && status && status !== saved.vehicleStatusId)
      return {
        data: await dataProvider.patchAction(`vehicles/${params.id}/change-status`, {
          vehicleStatusId: status,
        }),
      };
    return { data: saved };
  },

  delete: async (resource, params) => {
    const response = await fetchWithRetry(`${API_URL}/${resource}/${params.id}`, {
      method: "DELETE",
      credentials: "omit",
    });

    if (!response.ok) {
      // 403/409 несуть пояснення (системний запис, запис використовується).
      const reason = response.status < 500 ? errorText(await response.text()) : "";
      throw new Error(reason || tr("dataProvider.ne_vdalosia_vydalyty_zapys"));
    }

    return { data: {} };
  },

  deleteMany: async (resource, params) => {
    const responses = await Promise.all(
      params.ids.map((id) =>
        fetchWithRetry(`${API_URL}/${resource}/${id}`, {
          method: "DELETE",
          credentials: "omit",
        }),
      ),
    );

    const failed = responses.find((r) => !r.ok);
    if (failed) {
      const reason = failed.status < 500 ? errorText(await failed.text()) : "";
      throw new Error(reason || tr("dataProvider.ne_vdalosia_vydalyty_zapysy"));
    }

    return { data: params.ids };
  },

  // Одиничний ресурс без id (напр. fleet-stats зі зведенням по автопарку).
  getResource: async (path) => {
    const response = await fetchWithRetry(`${API_URL}/${path}`, {
      method: "GET",
      credentials: "omit",
    });

    if (!response.ok) throw await loadError(response);

    return response.json();
  },

  // Захищений файл (квитанція, фото пошкодження) як Blob.
  getBlob: async (path) => {
    const response = await fetchWithRetry(`${API_URL}/${path}`, {
      method: "GET",
      credentials: "omit",
    });

    if (!response.ok) throw new Error(tr("dataProvider.ne_vdalosia_zavantazhyty_fail"));

    return response.blob();
  },

  // Дії з іншими методами: скидання пароля, вимкнення пристрою.
  postAction: async (path) => {
    const response = await fetchWithRetry(`${API_URL}/${path}`, {
      method: "POST",
      credentials: "omit",
    });

    if (!response.ok) {
      throw new Error(errorText(await response.text()) || tr("dataProvider.ne_vdalosia_vykonaty_diiu"));
    }

    return response.json();
  },

  // POST із JSON-тілом, коли важливий статус відповіді (імпорт: 402 — підписка, 400 — ліміти).
  postJson: async (path, body) => {
    const { response, refusal } = await sendOrRefuse(`${API_URL}/${path}`, {
      method: "POST",
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (refusal) return refusal;

    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }

    const message = response.ok ? "" : data?.code ? errorText(text) : (data?.message ?? text);
    return { ok: response.ok, status: response.status, data, message };
  },

  // JSON-запит довільним методом (PUT/PATCH/POST) з розбором відповіді, як у postJson:
  // модулі компанії, виправлення змін, рішення щодо звітів.
  sendJson: async (method, path, body) => {
    const { response, refusal } = await sendOrRefuse(`${API_URL}/${path}`, {
      method,
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
    if (refusal) return refusal;

    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }

    const message = response.ok
      ? ""
      : data?.code
        ? errorText(text)
        : (data?.message ?? data?.title ?? (typeof data === "string" ? data : text));
    return { ok: response.ok, status: response.status, data, message };
  },

  deleteAction: async (path) => {
    const response = await fetchWithRetry(`${API_URL}/${path}`, {
      method: "DELETE",
      credentials: "omit",
    });

    if (!response.ok) {
      throw new Error(errorText(await response.text()) || tr("dataProvider.ne_vdalosia_vykonaty_diiu"));
    }
  },

  // Дії життєвого циклу (PATCH) поза CRUD-моделлю react-admin:
  // напр. tool-valuations/liabilities/{id}/lost, tool-transfers/{id}/accept.
  patchAction: async (path, body) => {
    const response = await fetchWithRetry(`${API_URL}/${path}`, {
      method: "PATCH",
      credentials: "omit",
      body: JSON.stringify(body ?? {}),
    });

    if (!response.ok) {
      const error = errorText(await response.text());
      throw new Error(error || tr("dataProvider.ne_vdalosia_vykonaty_diiu"));
    }

    const text = await response.text();
    return text ? JSON.parse(text) : {};
  },
};

export default dataProvider;
