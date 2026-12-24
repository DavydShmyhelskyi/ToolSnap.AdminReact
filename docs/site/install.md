# Встановлення й запуск

Панель сама даних не зберігає: їй потрібен [сервер](https://davydshmyhelskyi.github.io/ToolSnap.Server/install/).
Встановіть спершу його.

## Для розробки

Потрібен [Node.js](https://nodejs.org/) 20.19+ або 22.12+.

```bash
git clone https://github.com/DavydShmyhelskyi/ToolSnap.AdminReact.git ToolSnap.Admin
cd ToolSnap.Admin
npm install
npm run dev
```

Відкрийте адресу, яку покаже команда, зазвичай `http://localhost:5173`. Панель шукає сервер на `https://localhost:7062`.
Якщо він деінде:

=== "Windows (PowerShell)"

    ```powershell
    $env:API_PROXY_TARGET = "http://127.0.0.1:5029"; npm run dev
    ```

=== "Linux, macOS, Git Bash"

    ```bash
    API_PROXY_TARGET=http://127.0.0.1:5029 npm run dev
    ```

Увійдіть обліковим записом, який створив сервер: типово `admin@toolsnap.local` і пароль із `Seed:AdminPassword`.

У Windows сервер, базу й панель разом запускає
[лаунчер](https://davydshmyhelskyi.github.io/ToolSnap.Server/install/#лаунчер-для-windows).

## На своєму сервері

1. Візьміть готову збірку зі [сторінки релізів](https://github.com/DavydShmyhelskyi/ToolSnap.AdminReact/releases)
   (`toolsnap-admin-<версія>.zip`) або зберіть самі: `npm ci`, `npm run build`, готове — у теці `dist`.
2. Розмістіть файли на вебсервері.
3. Перенаправте `/api` на сервер ToolSnap. Приклад для nginx:

    ```nginx
    location /api/ {
        proxy_pass http://127.0.0.1:8080/;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 45m;
    }
    ```

4. Серверу задайте `Sessions__CookiePath=/api/auth` і `ASPNETCORE_FORWARDEDHEADERS_ENABLED=true`.
5. Увімкніть HTTPS: без нього браузер не збереже вхід.

!!! note "Приклад nginx не перевірено на справжньому сервері"
    Він складений за вимогами сервера. Після налаштування перевірте вхід, оновлення сторінки й завантаження фото.

Панель на окремому піддомені? Зберіть її з `VITE_API_URL=https://api.ваш-домен` і додайте адресу панелі серверу в
`Cors:AdminOrigins`.

## Налаштування

| Змінна | Коли діє | Що задає |
|---|---|---|
| `API_PROXY_TARGET` | `npm run dev`, `npm run preview` | сервер, на який іде `/api`; типово `https://localhost:7062` |
| `VITE_API_URL` | під час збірки | адреса сервера на іншому домені; типово `/api` на тому самому |
| `CHROME_PATH` | тести | де Chrome, якщо не на звичному місці |

Усе інше (підписка, ліміти, ключі ШІ) — це
[налаштування сервера](https://davydshmyhelskyi.github.io/ToolSnap.Server/settings/).

## Оновлення

Спершу [оновіть сервер](https://davydshmyhelskyi.github.io/ToolSnap.Server/update/), потім панель: `git pull --ff-only`,
`npm install`, перезапуск. Своїх даних панель не має, тож копіювати нічого.

## Як влаштовано код

React 19, react-admin 5, MUI 7, Vite. Будова й домовленості:
[docs/architecture.md](https://github.com/DavydShmyhelskyi/ToolSnap.AdminReact/blob/main/docs/architecture.md).
