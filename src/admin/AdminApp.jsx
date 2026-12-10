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
import { WorkTimePage } from "../features/workTime/WorkTimePage";
import { WorkReportsPage } from "../features/workReports/WorkReportsPage";
import { RentalsPage } from "../features/rentals/RentalsPage";
import { DetectionLimitPage } from "../features/detectionLimit/DetectionLimitPage";
import { Dashboard } from "./Dashboard";
import polyglotI18nProvider from "ra-i18n-polyglot";
import { ukrainianMessages } from "../i18n/ukrainianMessages";
import { englishAdminMessages } from "../i18n/englishMessages";

// Дві локалі: українська (типова) та англійська. Каталог української
// власний — офіційного ra-language-ukrainian немає. Вибір мови зберігає
// сам react-admin (його store), тож він переживає перезаходи.
const i18nProvider = polyglotI18nProvider(
  (locale) => (locale === "en" ? englishAdminMessages : ukrainianMessages),
  "uk",
  [
    { locale: "uk", name: "Українська" },
    { locale: "en", name: "English" },
  ]
);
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
          {hasAccess(permissions, "people") && (
            <Route path="/sync-problems" element={<SyncProblemsPage />} />
          )}
          {hasAccess(permissions, "people") && <Route path="/import" element={<ImportPage />} />}
          {/* Додаткові модулі: сторінки є завжди, але без увімкненого модуля сервер відповідає 404. */}
          {permissions === ROLE_OWNER && <Route path="/modules" element={<ModulesPage />} />}
          {hasAccess(permissions, "people") && <Route path="/work-time" element={<WorkTimePage />} />}
          {hasAccess(permissions, "people") && <Route path="/work-reports" element={<WorkReportsPage />} />}
          {hasAccess(permissions, "people") && <Route path="/rentals" element={<RentalsPage />} />}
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
          options={{ label: "Інструменти" }}
        />

        {/* PUT /tool-assignments/{id} сервер не підтримує: замість Edit —
            перегляд із дією «термін повернення». */}
        <Resource
          name="tool-assignments"
          list={ToolAssignmentList}
          show={ToolAssignmentShow}
          create={hasAccess(permissions, "catalog") ? ToolAssignmentCreate : undefined}
          options={{ label: "Видачі" }}
        />

        <Resource name="tool-transfers" list={ToolTransferList} options={{ label: "Передачі" }} />

        {/* --- Звітність --- */}
        {hasAccess(permissions, "reports") && (
          <Resource
            name="overdue-report"
            list={OverdueReportList}
            options={{ label: "Прострочення" }}
          />
        )}

        {hasAccess(permissions, "reports") && (
          <Resource
            name="tool-valuations"
            list={ToolValuationList}
            options={{ label: "Матеріальна відповідальність" }}
          />
        )}

        {/* --- Техніка --- */}
        <Resource
          name="vehicles"
          list={VehicleList}
          show={VehicleShow}
          edit={hasAccess(permissions, "catalog") ? VehicleEdit : undefined}
          create={hasAccess(permissions, "catalog") ? VehicleCreate : undefined}
          options={{ label: "Техніка" }}
        />

        {/* Закріплення техніки: PUT сервер не має, повернення - окрема дія. */}
        <Resource
          name="vehicle-assignments"
          list={VehicleAssignmentList}
          create={hasAccess(permissions, "catalog") ? VehicleAssignmentCreate : undefined}
          options={{ label: "Закріплення техніки" }}
        />

        <Resource
          name="vehicle-transfers"
          list={VehicleTransferList}
          options={{ label: "Передачі техніки" }}
        />

        <Resource
          name="vehicle-couplings"
          list={VehicleCouplingList}
          options={{ label: "Зчіпки" }}
        />

        <Resource
          name="vehicle-maintenance"
          list={VehicleMaintenanceList}
          edit={hasAccess(permissions, "catalog") ? VehicleMaintenanceEdit : undefined}
          create={hasAccess(permissions, "catalog") ? VehicleMaintenanceCreate : undefined}
          options={{ label: "ТО і ремонт" }}
        />

        <Resource
          name="vehicle-documents"
          list={VehicleDocumentList}
          edit={hasAccess(permissions, "catalog") ? VehicleDocumentEdit : undefined}
          create={hasAccess(permissions, "catalog") ? VehicleDocumentCreate : undefined}
          options={{ label: "Документи техніки" }}
        />

        <Resource name="fuel-logs" list={FuelLogList} options={{ label: "Заправки" }} />

        {/* --- Довідники ---
            Статуси, типи дій і фото та ролі спільні для всіх компаній, тому тут
            вони лише для перегляду. */}
        {hasAccess(permissions, "catalog") && (
          <Resource
            name="tool-types"
            list={ToolTypeList}
            edit={ToolTypeEdit}
            create={ToolTypeCreate}
            options={{ label: "Категорії" }}
          />
        )}

        {/* Підтипи — закритий довідник із сидера, лише для читання:
            потрібен, щоб ReferenceField/ReferenceInput могли його тягнути. */}
        <Resource name="tool-subtypes" options={{ label: "Підтипи" }} />

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="brands"
            list={BrandList}
            edit={BrandEdit}
            create={BrandCreate}
            options={{ label: "Бренди" }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="models"
            list={ModelList}
            edit={ModelEdit}
            create={ModelCreate}
            options={{ label: "Моделі" }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="tool-statuses"
            list={ToolStatusList}
            options={{ label: "Статуси" }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="vehicle-categories"
            list={VehicleCategoryList}
            edit={VehicleCategoryEdit}
            create={VehicleCategoryCreate}
            options={{ label: "Категорії техніки" }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="vehicle-brands"
            list={VehicleBrandList}
            edit={VehicleBrandEdit}
            create={VehicleBrandCreate}
            options={{ label: "Бренди техніки" }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="vehicle-models"
            list={VehicleModelList}
            edit={VehicleModelEdit}
            create={VehicleModelCreate}
            options={{ label: "Моделі техніки" }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="vehicle-statuses"
            list={VehicleStatusList}
            options={{ label: "Статуси техніки" }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="vehicle-document-types"
            list={VehicleDocumentTypeList}
            edit={VehicleDocumentTypeEdit}
            create={VehicleDocumentTypeCreate}
            options={{ label: "Типи документів" }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="action-types"
            list={ActionTypeList}
            options={{ label: "Типи дій" }}
          />
        )}

        {/* --- Фото та розпізнавання --- */}
        {/* Фото й детекції незмінні: сервер дозволяє лише створення та видалення. */}
        <Resource
          name="tool-photos"
          list={ToolPhotoList}
          create={hasAccess(permissions, "catalog") ? ToolPhotoCreate : undefined}
          options={{ label: "Фото інструменту" }}
        />

        <Resource
          name="detected-tools"
          list={DetectedToolList}
          create={hasAccess(permissions, "catalog") ? DetectedToolCreate : undefined}
          options={{ label: "Розпізнане" }}
        />

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="photo-sessions"
            list={PhotoSessionList}
            create={PhotoSessionCreate}
            options={{ label: "Сесії зйомки" }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="photos-for-detection"
            list={PhotoForDetectionList}
            create={PhotoForDetectionCreate}
            options={{ label: "Фото для розпізнавання" }}
          />
        )}

        {hasAccess(permissions, "catalog") && (
          <Resource
            name="photo-types"
            list={PhotoTypeList}
            options={{ label: "Типи фото" }}
          />
        )}

        {/* --- Локації --- */}
        {hasAccess(permissions, "locations") && (
          <Resource
            name="locations"
            list={LocationList}
            edit={LocationEdit}
            create={LocationCreate}
            options={{ label: "Локації" }}
          />
        )}

        {hasAccess(permissions, "locations") && (
          <Resource
            name="location-types"
            list={LocationTypeList}
            edit={LocationTypeEdit}
            create={LocationTypeCreate}
            options={{ label: "Типи локацій" }}
          />
        )}

        {/* --- Люди --- */}
        {hasAccess(permissions, "people") && (
          <Resource
            name="users"
            list={UserList}
            edit={UserEdit}
            create={UserCreate}
            options={{ label: "Працівники" }}
          />
        )}

        {hasAccess(permissions, "people") && (
          <Resource
            name="roles"
            list={RoleList}
            options={{ label: "Ролі" }}
          />
        )}
      </>
    )}
  </Admin>
  );
};
