import { AccessDenied, Admin, Title } from "react-admin";
import dataProvider from "./dataProvider";
import authProvider from "./authProvider";
import { MyLayout } from "./layout/Layout";
import SignIn from "../pages/sign-in/SignIn";
import { Dashboard } from "./Dashboard";
import polyglotI18nProvider from "ra-i18n-polyglot";
import { ukrainianMessages } from "../i18n/ukrainianMessages";
import { englishAdminMessages } from "../i18n/englishMessages";
import { currentLanguage, LANGUAGES, setLanguage } from "../i18n";
import { savePreferences } from "../i18n/preferences";

// Дві локалі: українська (типова) та англійська. Каталог української
// власний — офіційного ra-language-ukrainian немає. Вибір мови зберігає
// сам react-admin (його store), тож він переживає перезаходи.
const polyglot = polyglotI18nProvider(
  (locale) => (locale === "en" ? englishAdminMessages : ukrainianMessages),
  currentLanguage(),
  LANGUAGES.map(({ code, name }) => ({ locale: code, name })),
);

// Зміна мови зберігається в профілі на сервері; сторінка перезавантажується, щоб
// перекладались і рядки, обчислені під час імпорту модулів.
const i18nProvider = {
  ...polyglot,
  changeLocale: async (locale) => {
    if (locale === currentLanguage()) return polyglot.changeLocale(locale);
    await savePreferences({ languageCode: locale });
    setLanguage(locale);
  },
};
import { createQueryClient } from "./queryClient";
import { panelRoutes } from "./panelRoutes";
import { useThemeSettings } from "../theme/themeSettingsContext";

const queryClient = createQueryClient();

// Типова сторінка не має назви, і шапка лишалась порожньою.
const AccessDeniedPage = () => (
  <>
    <Title title="ra.page.access_denied" />
    <AccessDenied />
  </>
);

// Набір ресурсів залежить від ролі (utils/roles.js). Робітник бачить лише
// облікові операції, адміністратор — ще довідники та звіти, власник — усе.
// <Admin> тримає власний ThemeProvider і перекриває зовнішню тему, тому
// зібрану тему (режим + акцент) передаємо йому напряму — інакше вибір
// користувача не видно в жодному екрані панелі.
export const AdminApp = () => {
  const { theme } = useThemeSettings();

  return (
    <Admin
      // Без цього react-admin повідомляє своїм розробникам адресу, де відкрито панель.
      disableTelemetry
      dataProvider={dataProvider}
      queryClient={queryClient}
      authProvider={authProvider}
      loginPage={SignIn}
      accessDenied={AccessDeniedPage}
      layout={MyLayout}
      dashboard={Dashboard}
      i18nProvider={i18nProvider}
      theme={theme}
      title="ToolSnap"
    >
      {panelRoutes}
    </Admin>
  );
};
