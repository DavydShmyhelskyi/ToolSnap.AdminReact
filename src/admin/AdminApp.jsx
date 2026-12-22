import { Admin, Resource, CustomRoutes } from "react-admin";
import { Navigate, Route } from "react-router-dom";
import dataProvider from "./dataProvider";
import authProvider from "./authProvider";
import { MyLayout } from "./layout/Layout";
import SignIn from "../pages/sign-in/SignIn";
import { ProfilePage } from "../pages/profile/ProfilePage";
import { SyncProblemsPage } from "../pages/sync/SyncProblemsPage";
import { ImportPage } from "../features/import/ImportPage";
import { ModulesPage } from "../features/modules/ModulesPage";
import { ModuleGate } from "../features/modules/ModuleGate";
import { MODULES } from "../features/modules/useModules";
import { WorkTimePage } from "../features/workTime/WorkTimePage";
import { WorkReportsPage } from "../features/workReports/WorkReportsPage";
import { RentalsPage } from "../features/rentals/RentalsPage";
import { DetectionLimitPage } from "../features/detectionLimit/DetectionLimitPage";
import { Dashboard } from "./Dashboard";
import { EditPolicyPage } from "../features/settings/EditPolicyPage";
import { DamageReportsPage } from "../features/damage/DamageReportsPage";
import { ContoursPage } from "../features/contours/ContoursPage";
import { RequestsPage } from "../features/developer/RequestsPage";
import { ShowcasePage } from "../features/showcase/ShowcaseControls";
import { DeveloperAccessPage } from "../features/developer/DeveloperAccessPage";
import { DeveloperCompaniesPage } from "../features/developer/DeveloperCompaniesPage";
import { CompanyPage } from "../features/settings/CompanyPage";
import { DictionariesPage } from "../features/settings/DictionariesPage";
import { TranslationsPage } from "../features/translations/TranslationsPage";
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
  LANGUAGES.map(({ code, name }) => ({ locale: code, name }))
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
import { hasAccess, ROLE_OWNER } from "../utils/roles";
import { useThemeSettings } from "../theme/themeSettingsContext";

// Tools
import { ToolList } from "../features/tools/ToolList";
import { ToolEdit } from "../features/tools/ToolEdit";
import { ToolShow } from "../features/tools/ToolShow";
import { ToolCreate } from "../features/tools/ToolCreate";

// Action Types
import { ActionTypeList } from "../features/action-types/ActionTypeList";

// Location Types
import { LocationTypeList } from "../features/locationTypes/LocationTypeList";
import { LocationTypeEdit } from "../features/locationTypes/LocationTypeEdit";
import { LocationTypeCreate } from "../features/locationTypes/LocationTypeCreate";

// Roles
import { RoleList } from "../features/roles/RoleList";

// Photo Types
import { PhotoTypeList } from "../features/photoTypes/PhotoTypeList";

// Tool Statuses
import { ToolStatusList } from "../features/toolStatuses/ToolStatusList";

// Models
import { ModelList } from "../features/models/ModelList";
import { ModelEdit } from "../features/models/ModelEdit";
import { ModelCreate } from "../features/models/ModelCreate";

// Brands
import { BrandList } from "../features/brands/BrandList";
import { BrandEdit } from "../features/brands/BrandEdit";
import { BrandCreate } from "../features/brands/BrandCreate";

// Tool Types (у панелі — «Категорії інструменту»)
import { ToolTypeList } from "../features/toolTypes/ToolTypeList";
import { ToolTypeEdit } from "../features/toolTypes/ToolTypeEdit";
import { ToolTypeCreate } from "../features/toolTypes/ToolTypeCreate";

// Photo Sessions
import { PhotoSessionList } from "../features/photoSessions/PhotoSessionList";
import { PhotoSessionCreate } from "../features/photoSessions/PhotoSessionCreate";

// Photos For Detection
import { PhotoForDetectionList } from "../features/photoForDetections/PhotoForDetectionList";
import { PhotoForDetectionCreate } from "../features/photoForDetections/PhotoForDetectionCreate";

// Users
import { UserList } from "../features/users/UserList";
import { UserEdit } from "../features/users/UserEdit";
import { UserCreate } from "../features/users/UserCreate";

// Tool Photos
import { ToolPhotoList } from "../features/toolPhotos/ToolPhotoList";
import { ToolPhotoCreate } from "../features/toolPhotos/ToolPhotoCreate";

// Tool Assignments
import { ToolAssignmentList } from "../features/toolAssignments/ToolAssignmentList";
import { ToolAssignmentShow } from "../features/toolAssignments/ToolAssignmentShow";
import { ToolAssignmentCreate } from "../features/toolAssignments/ToolAssignmentCreate";

// Detected Tools
import { DetectedToolList } from "../features/detectedTools/DetectedToolList";
import { DetectedToolCreate } from "../features/detectedTools/DetectedToolCreate";

// Locations
import { LocationList } from "../features/locations/LocationList";
import { LocationEdit } from "../features/locations/LocationEdit";
import { LocationCreate } from "../features/locations/LocationCreate";

// Vehicles (техніка)
import { VehicleList } from "../features/vehicles/VehicleList";
import { VehicleEdit } from "../features/vehicles/VehicleEdit";
import { VehicleShow } from "../features/vehicles/VehicleShow";
import { VehicleCreate } from "../features/vehicles/VehicleCreate";
import { VehicleBrandList } from "../features/vehicleBrands/VehicleBrandList";
import { VehicleBrandEdit } from "../features/vehicleBrands/VehicleBrandEdit";
import { VehicleBrandCreate } from "../features/vehicleBrands/VehicleBrandCreate";
import { VehicleStatusList } from "../features/vehicleStatuses/VehicleStatusList";
import { VehicleCategoryList } from "../features/vehicleCategories/VehicleCategoryList";
import { VehicleCategoryEdit } from "../features/vehicleCategories/VehicleCategoryEdit";
import { VehicleCategoryCreate } from "../features/vehicleCategories/VehicleCategoryCreate";
import { VehicleModelList } from "../features/vehicleModels/VehicleModelList";
import { VehicleModelEdit } from "../features/vehicleModels/VehicleModelEdit";
import { VehicleModelCreate } from "../features/vehicleModels/VehicleModelCreate";
import { VehicleDocumentTypeList } from "../features/vehicleDocumentTypes/VehicleDocumentTypeList";
import { VehicleDocumentTypeEdit } from "../features/vehicleDocumentTypes/VehicleDocumentTypeEdit";
import { VehicleDocumentTypeCreate } from "../features/vehicleDocumentTypes/VehicleDocumentTypeCreate";
import { VehicleAssignmentList } from "../features/vehicleAssignments/VehicleAssignmentList";
import { VehicleAssignmentCreate } from "../features/vehicleAssignments/VehicleAssignmentCreate";
import { VehicleTransferList } from "../features/vehicleTransfers/VehicleTransferList";
import { VehicleCouplingList } from "../features/vehicleCouplings/VehicleCouplingList";
import { VehicleMaintenanceList } from "../features/vehicleMaintenance/VehicleMaintenanceList";
import { VehicleMaintenanceEdit } from "../features/vehicleMaintenance/VehicleMaintenanceEdit";
import { VehicleMaintenanceCreate } from "../features/vehicleMaintenance/VehicleMaintenanceCreate";
import { VehicleDocumentList } from "../features/vehicleDocuments/VehicleDocumentList";
import { VehicleDocumentEdit } from "../features/vehicleDocuments/VehicleDocumentEdit";
import { VehicleDocumentCreate } from "../features/vehicleDocuments/VehicleDocumentCreate";
import { FuelLogList } from "../features/fuelLogs/FuelLogList";
import { PlateSearchPage } from "../pages/fleet/PlateSearchPage";

// Transfers / valuations / overdue report
import { ToolTransferList } from "../features/toolTransfers/ToolTransferList";
import { ToolValuationList } from "../features/toolValuations/ToolValuationList";
import { OverdueReportList } from "../features/overdueReport/OverdueReportList";
import { tr } from "../i18n";

// Набір ресурсів залежить від ролі (utils/roles.js). Робітник бачить лише
// облікові операції, адміністратор — ще довідники та звіти, власник — усе.
// <Admin> тримає власний ThemeProvider і перекриває зовнішню тему, тому
// зібрану тему (режим + акцент) передаємо йому напряму — інакше вибір
// користувача не видно в жодному екрані панелі.
export const AdminApp = () => {
  const { theme } = useThemeSettings();

  return (
  <Admin
    dataProvider={dataProvider}
    authProvider={authProvider}
    loginPage={SignIn}
    layout={MyLayout}
    dashboard={Dashboard}
    i18nProvider={i18nProvider}
    theme={theme}
    title="ToolSnap"
  >
    {(permissions) => (
      <>
        <CustomRoutes>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/fleet-search" element={<PlateSearchPage />} />
          {hasAccess(permissions, "system") && <Route path="/detection-limit" element={<DetectionLimitPage />} />}
          {hasAccess(permissions, "system") && <Route path="/translations" element={<TranslationsPage />} />}
          {hasAccess(permissions, "people") && (
            <Route path="/sync-problems" element={<SyncProblemsPage />} />
          )}
          {hasAccess(permissions, "people") && <Route path="/import" element={<ImportPage />} />}
          {/* Додаткові модулі: сторінки є завжди, але без увімкненого модуля сервер відповідає 404. */}
          {/* Адміністратор бачить модулі лише для читання: вмикає їх замовник. */}
          {hasAccess(permissions, "people") && <Route path="/modules" element={<ModulesPage />} />}
          {permissions === ROLE_OWNER && <Route path="/company" element={<CompanyPage />} />}
          <Route path="/dictionaries" element={<DictionariesPage />} />
          <Route path="/requests" element={<RequestsPage />} />
          {hasAccess(permissions, "people") && <Route path="/edit-policy" element={<EditPolicyPage />} />}
          {hasAccess(permissions, "reports") && <Route path="/damage-reports" element={<DamageReportsPage />} />}
          {hasAccess(permissions, "people") && <Route path="/showcase" element={<ShowcasePage />} />}
          <Route path="/contours" element={<ContoursPage />} />
          {permissions === ROLE_OWNER && <Route path="/developer-access" element={<DeveloperAccessPage />} />}
          {hasAccess(permissions, "system") && <Route path="/developer-companies" element={<DeveloperCompaniesPage />} />}
          {hasAccess(permissions, "people") && <Route path="/work-time" element={<ModuleGate module={MODULES.workTime}><WorkTimePage /></ModuleGate>} />}
          {hasAccess(permissions, "people") && <Route path="/work-reports" element={<ModuleGate module={MODULES.workReport}><WorkReportsPage /></ModuleGate>} />}
          {hasAccess(permissions, "people") && <Route path="/rentals" element={<ModuleGate module={MODULES.toolRental}><RentalsPage /></ModuleGate>} />}
          {/* Статистика переїхала в «Огляд». */}
          <Route path="/statistics" element={<Navigate to="/" replace />} />
        </CustomRoutes>

        {/* --- Облік --- */}
        {/* show — екран історії: мапа + журнал подій + фото детекції. */}
        <Resource
          name="tools"
          list={ToolList}
          show={ToolShow}
          edit={hasAccess(permissions, "catalog") ? ToolEdit : undefined}
          create={hasAccess(permissions, "catalog") ? ToolCreate : undefined}
          options={{ label: tr("AdminApp.instrumenty") }}
        />

        {/* PUT /tool-assignments/{id} сервер не підтримує: замість Edit —
            перегляд із дією «термін повернення». */}
        <Resource
          name="tool-assignments"
          list={ToolAssignmentList}
          show={ToolAssignmentShow}
          create={hasAccess(permissions, "catalog") ? ToolAssignmentCreate : undefined}
          options={{ label: tr("AdminApp.vydachi") }}
        />

        <Resource name="tool-transfers" list={ToolTransferList} options={{ label: tr("AdminApp.peredachi") }} />

        {/* --- Звітність --- */}
        {hasAccess(permissions, "reports") && (
          <Resource
            name="overdue-report"
            list={OverdueReportList}
            options={{ label: tr("AdminApp.prostrochennia") }}
          />
        )}

        {hasAccess(permissions, "reports") && (
          <Resource
            name="tool-valuations"
            list={ToolValuationList}
            options={{ label: tr("AdminApp.materialna_vidpovidalnist") }}
          />
        )}

        {/* --- Техніка --- */}
        <Resource
          name="vehicles"
          list={VehicleList}
          show={VehicleShow}
          edit={hasAccess(permissions, "catalog") ? VehicleEdit : undefined}
          create={hasAccess(permissions, "catalog") ? VehicleCreate : undefined}
          options={{ label: tr("AdminApp.tekhnika") }}
        />

        {/* Закріплення техніки: PUT сервер не має, повернення - окрема дія. */}
        <Resource
          name="vehicle-assignments"
          list={VehicleAssignmentList}
          create={hasAccess(permissions, "catalog") ? VehicleAssignmentCreate : undefined}
          options={{ label: tr("AdminApp.zakriplennia_tekhniky") }}
        />

        <Resource
          name="vehicle-transfers"
          list={VehicleTransferList}
          options={{ label: tr("AdminApp.peredachi_tekhniky") }}
        />

        <Resource
          name="vehicle-couplings"
          list={VehicleCouplingList}
          options={{ label: tr("AdminApp.zchipky") }}
        />

        <Resource
          name="vehicle-maintenance"
          list={VehicleMaintenanceList}
          edit={hasAccess(permissions, "catalog") ? VehicleMaintenanceEdit : undefined}
          create={hasAccess(permissions, "catalog") ? VehicleMaintenanceCreate : undefined}
          options={{ label: tr("AdminApp.to_i_remont") }}
        />

        <Resource
          name="vehicle-documents"
          list={VehicleDocumentList}
          edit={hasAccess(permissions, "catalog") ? VehicleDocumentEdit : undefined}
          create={hasAccess(permissions, "catalog") ? VehicleDocumentCreate : undefined}
          options={{ label: tr("AdminApp.dokumenty_tekhniky") }}
        />

        <Resource name="fuel-logs" list={FuelLogList} options={{ label: tr("AdminApp.zapravky") }} />

        {/* --- Довідники ---
            Статуси, типи дій і фото та ролі спільні для всіх компаній, тому тут
            вони лише для перегляду. */}
        {hasAccess(permissions, "catalog") && (
          <Resource
            name="tool-types"
            list={ToolTypeList}
            edit={ToolTypeEdit}
            create={ToolTypeCreate}
            options={{ label: tr("AdminApp.katehorii") }}
          />
        )}

        {/* Підтипи — закритий довідник із сидера, лише для читання:
            потрібен, щоб ReferenceField/ReferenceInput могли його тягнути. */}
        <Resource name="tool-subtypes" options={{ label: tr("AdminApp.pidtypy") }} />

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="brands"
            list={BrandList}
            edit={BrandEdit}
            create={BrandCreate}
            options={{ label: tr("AdminApp.brendy") }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="models"
            list={ModelList}
            edit={ModelEdit}
            create={ModelCreate}
            options={{ label: tr("AdminApp.modeli") }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="tool-statuses"
            list={ToolStatusList}
            options={{ label: tr("AdminApp.statusy") }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="vehicle-categories"
            list={VehicleCategoryList}
            edit={VehicleCategoryEdit}
            create={VehicleCategoryCreate}
            options={{ label: tr("AdminApp.katehorii_tekhniky") }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="vehicle-brands"
            list={VehicleBrandList}
            edit={VehicleBrandEdit}
            create={VehicleBrandCreate}
            options={{ label: tr("AdminApp.brendy_tekhniky") }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="vehicle-models"
            list={VehicleModelList}
            edit={VehicleModelEdit}
            create={VehicleModelCreate}
            options={{ label: tr("AdminApp.modeli_tekhniky") }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="vehicle-statuses"
            list={VehicleStatusList}
            options={{ label: tr("AdminApp.statusy_tekhniky") }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="vehicle-document-types"
            list={VehicleDocumentTypeList}
            edit={VehicleDocumentTypeEdit}
            create={VehicleDocumentTypeCreate}
            options={{ label: tr("AdminApp.typy_dokumentiv") }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="action-types"
            list={ActionTypeList}
            options={{ label: tr("AdminApp.typy_dii") }}
          />
        )}

        {/* --- Фото та розпізнавання --- */}
        {/* Фото й детекції незмінні: сервер дозволяє лише створення та видалення. */}
        <Resource
          name="tool-photos"
          list={ToolPhotoList}
          create={hasAccess(permissions, "catalog") ? ToolPhotoCreate : undefined}
          options={{ label: tr("AdminApp.foto_instrumentu") }}
        />

        <Resource
          name="detected-tools"
          list={DetectedToolList}
          create={hasAccess(permissions, "catalog") ? DetectedToolCreate : undefined}
          options={{ label: tr("AdminApp.rozpiznane") }}
        />

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="photo-sessions"
            list={PhotoSessionList}
            create={PhotoSessionCreate}
            options={{ label: tr("AdminApp.sesii_ziomky") }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="photos-for-detection"
            list={PhotoForDetectionList}
            create={PhotoForDetectionCreate}
            options={{ label: tr("AdminApp.foto_dlia_rozpiznavannia") }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="photo-types"
            list={PhotoTypeList}
            options={{ label: tr("AdminApp.typy_foto") }}
          />
        )}

        {/* --- Локації --- */}
        {hasAccess(permissions, "locations") && (
          <Resource
            name="locations"
            list={LocationList}
            edit={LocationEdit}
            create={LocationCreate}
            options={{ label: tr("AdminApp.lokatsii") }}
          />
        )}

        {hasAccess(permissions, "locations") && (
          <Resource
            name="location-types"
            list={LocationTypeList}
            edit={LocationTypeEdit}
            create={LocationTypeCreate}
            options={{ label: tr("AdminApp.typy_lokatsii") }}
          />
        )}

        {/* --- Люди --- */}
        {hasAccess(permissions, "people") && (
          <Resource
            name="users"
            list={UserList}
            edit={UserEdit}
            create={UserCreate}
            options={{ label: tr("AdminApp.pratsivnyky") }}
          />
        )}

        {hasAccess(permissions, "people") && (
          <Resource
            name="roles"
            list={RoleList}
            options={{ label: tr("AdminApp.roli") }}
          />
        )}
      </>
    )}
  </Admin>
  );
};
