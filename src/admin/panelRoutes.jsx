import { CustomRoutes, Resource } from "react-admin";
import { Navigate, Route } from "react-router-dom";
import { hasAccess, ROLE_OWNER } from "../utils/roles";
import { tr } from "../i18n";
import { page } from "./lazyPage";
import { ModuleGate } from "../features/modules/ModuleGate";
import { MODULES } from "../features/modules/moduleNames";

// Кожен екран вантажиться, коли його вперше відкрили.
const ProfilePage = page(() => import("../pages/profile/ProfilePage"), "ProfilePage");
const SyncProblemsPage = page(() => import("../pages/sync/SyncProblemsPage"), "SyncProblemsPage");
const ImportPage = page(() => import("../features/import/ImportPage"), "ImportPage");
const ModulesPage = page(() => import("../features/modules/ModulesPage"), "ModulesPage");
const WorkTimePage = page(() => import("../features/workTime/WorkTimePage"), "WorkTimePage");
const WorkReportsPage = page(() => import("../features/workReports/WorkReportsPage"), "WorkReportsPage");
const RentalsPage = page(() => import("../features/rentals/RentalsPage"), "RentalsPage");
const DetectionLimitPage = page(
  () => import("../features/detectionLimit/DetectionLimitPage"),
  "DetectionLimitPage",
);
const EditPolicyPage = page(() => import("../features/settings/EditPolicyPage"), "EditPolicyPage");
const PhotoChecksPage = page(() => import("../features/photoChecks/PhotoChecksPage"), "PhotoChecksPage");
const DamageReportsPage = page(() => import("../features/damage/DamageReportsPage"), "DamageReportsPage");
const ContoursPage = page(() => import("../features/contours/ContoursPage"), "ContoursPage");
const RequestsPage = page(() => import("../features/developer/RequestsPage"), "RequestsPage");
const ShowcasePage = page(() => import("../features/showcase/ShowcaseControls"), "ShowcasePage");
const DeveloperAccessPage = page(
  () => import("../features/developer/DeveloperAccessPage"),
  "DeveloperAccessPage",
);
const DeveloperCompaniesPage = page(
  () => import("../features/developer/DeveloperCompaniesPage"),
  "DeveloperCompaniesPage",
);
const CompanyPage = page(() => import("../features/settings/CompanyPage"), "CompanyPage");
const DictionariesPage = page(() => import("../features/settings/DictionariesPage"), "DictionariesPage");
const TranslationsPage = page(() => import("../features/translations/TranslationsPage"), "TranslationsPage");
const ToolList = page(() => import("../features/tools/ToolList"), "ToolList");
const ToolEdit = page(() => import("../features/tools/ToolEdit"), "ToolEdit");
const ToolShow = page(() => import("../features/tools/ToolShow"), "ToolShow");
const ToolCreate = page(() => import("../features/tools/ToolCreate"), "ToolCreate");
const ActionTypeList = page(() => import("../features/action-types/ActionTypeList"), "ActionTypeList");
const LocationTypeList = page(() => import("../features/locationTypes/LocationTypeList"), "LocationTypeList");
const LocationTypeEdit = page(() => import("../features/locationTypes/LocationTypeEdit"), "LocationTypeEdit");
const LocationTypeCreate = page(
  () => import("../features/locationTypes/LocationTypeCreate"),
  "LocationTypeCreate",
);
const RoleList = page(() => import("../features/roles/RoleList"), "RoleList");
const PhotoTypeList = page(() => import("../features/photoTypes/PhotoTypeList"), "PhotoTypeList");
const ToolStatusList = page(() => import("../features/toolStatuses/ToolStatusList"), "ToolStatusList");
const ModelList = page(() => import("../features/models/ModelList"), "ModelList");
const ModelEdit = page(() => import("../features/models/ModelEdit"), "ModelEdit");
const ModelCreate = page(() => import("../features/models/ModelCreate"), "ModelCreate");
const BrandList = page(() => import("../features/brands/BrandList"), "BrandList");
const BrandEdit = page(() => import("../features/brands/BrandEdit"), "BrandEdit");
const BrandCreate = page(() => import("../features/brands/BrandCreate"), "BrandCreate");
const ToolTypeList = page(() => import("../features/toolTypes/ToolTypeList"), "ToolTypeList");
const ToolTypeEdit = page(() => import("../features/toolTypes/ToolTypeEdit"), "ToolTypeEdit");
const ToolTypeCreate = page(() => import("../features/toolTypes/ToolTypeCreate"), "ToolTypeCreate");
const PhotoSessionList = page(() => import("../features/photoSessions/PhotoSessionList"), "PhotoSessionList");
const PhotoSessionCreate = page(
  () => import("../features/photoSessions/PhotoSessionCreate"),
  "PhotoSessionCreate",
);
const PhotoForDetectionList = page(
  () => import("../features/photoForDetections/PhotoForDetectionList"),
  "PhotoForDetectionList",
);
const PhotoForDetectionCreate = page(
  () => import("../features/photoForDetections/PhotoForDetectionCreate"),
  "PhotoForDetectionCreate",
);
const UserList = page(() => import("../features/users/UserList"), "UserList");
const UserEdit = page(() => import("../features/users/UserEdit"), "UserEdit");
const UserCreate = page(() => import("../features/users/UserCreate"), "UserCreate");
const ToolPhotoList = page(() => import("../features/toolPhotos/ToolPhotoList"), "ToolPhotoList");
const ToolPhotoCreate = page(() => import("../features/toolPhotos/ToolPhotoCreate"), "ToolPhotoCreate");
const ToolAssignmentList = page(
  () => import("../features/toolAssignments/ToolAssignmentList"),
  "ToolAssignmentList",
);
const ToolAssignmentShow = page(
  () => import("../features/toolAssignments/ToolAssignmentShow"),
  "ToolAssignmentShow",
);
const ToolAssignmentCreate = page(
  () => import("../features/toolAssignments/ToolAssignmentCreate"),
  "ToolAssignmentCreate",
);
const DetectedToolList = page(() => import("../features/detectedTools/DetectedToolList"), "DetectedToolList");
const DetectedToolCreate = page(
  () => import("../features/detectedTools/DetectedToolCreate"),
  "DetectedToolCreate",
);
const LocationList = page(() => import("../features/locations/LocationList"), "LocationList");
const LocationEdit = page(() => import("../features/locations/LocationEdit"), "LocationEdit");
const LocationCreate = page(() => import("../features/locations/LocationCreate"), "LocationCreate");
const VehicleList = page(() => import("../features/vehicles/VehicleList"), "VehicleList");
const VehicleEdit = page(() => import("../features/vehicles/VehicleEdit"), "VehicleEdit");
const VehicleShow = page(() => import("../features/vehicles/VehicleShow"), "VehicleShow");
const VehicleCreate = page(() => import("../features/vehicles/VehicleCreate"), "VehicleCreate");
const VehicleBrandList = page(() => import("../features/vehicleBrands/VehicleBrandList"), "VehicleBrandList");
const VehicleBrandEdit = page(() => import("../features/vehicleBrands/VehicleBrandEdit"), "VehicleBrandEdit");
const VehicleBrandCreate = page(
  () => import("../features/vehicleBrands/VehicleBrandCreate"),
  "VehicleBrandCreate",
);
const VehicleStatusList = page(
  () => import("../features/vehicleStatuses/VehicleStatusList"),
  "VehicleStatusList",
);
const VehicleCategoryList = page(
  () => import("../features/vehicleCategories/VehicleCategoryList"),
  "VehicleCategoryList",
);
const VehicleCategoryEdit = page(
  () => import("../features/vehicleCategories/VehicleCategoryEdit"),
  "VehicleCategoryEdit",
);
const VehicleCategoryCreate = page(
  () => import("../features/vehicleCategories/VehicleCategoryCreate"),
  "VehicleCategoryCreate",
);
const VehicleModelList = page(() => import("../features/vehicleModels/VehicleModelList"), "VehicleModelList");
const VehicleModelEdit = page(() => import("../features/vehicleModels/VehicleModelEdit"), "VehicleModelEdit");
const VehicleModelCreate = page(
  () => import("../features/vehicleModels/VehicleModelCreate"),
  "VehicleModelCreate",
);
const VehicleDocumentTypeList = page(
  () => import("../features/vehicleDocumentTypes/VehicleDocumentTypeList"),
  "VehicleDocumentTypeList",
);
const VehicleDocumentTypeEdit = page(
  () => import("../features/vehicleDocumentTypes/VehicleDocumentTypeEdit"),
  "VehicleDocumentTypeEdit",
);
const VehicleDocumentTypeCreate = page(
  () => import("../features/vehicleDocumentTypes/VehicleDocumentTypeCreate"),
  "VehicleDocumentTypeCreate",
);
const VehicleAssignmentList = page(
  () => import("../features/vehicleAssignments/VehicleAssignmentList"),
  "VehicleAssignmentList",
);
const VehicleAssignmentCreate = page(
  () => import("../features/vehicleAssignments/VehicleAssignmentCreate"),
  "VehicleAssignmentCreate",
);
const VehicleTransferList = page(
  () => import("../features/vehicleTransfers/VehicleTransferList"),
  "VehicleTransferList",
);
const VehicleCouplingList = page(
  () => import("../features/vehicleCouplings/VehicleCouplingList"),
  "VehicleCouplingList",
);
const VehicleMaintenanceList = page(
  () => import("../features/vehicleMaintenance/VehicleMaintenanceList"),
  "VehicleMaintenanceList",
);
const VehicleMaintenanceEdit = page(
  () => import("../features/vehicleMaintenance/VehicleMaintenanceEdit"),
  "VehicleMaintenanceEdit",
);
const VehicleMaintenanceCreate = page(
  () => import("../features/vehicleMaintenance/VehicleMaintenanceCreate"),
  "VehicleMaintenanceCreate",
);
const VehicleDocumentList = page(
  () => import("../features/vehicleDocuments/VehicleDocumentList"),
  "VehicleDocumentList",
);
const VehicleDocumentEdit = page(
  () => import("../features/vehicleDocuments/VehicleDocumentEdit"),
  "VehicleDocumentEdit",
);
const VehicleDocumentCreate = page(
  () => import("../features/vehicleDocuments/VehicleDocumentCreate"),
  "VehicleDocumentCreate",
);
const FuelLogList = page(() => import("../features/fuelLogs/FuelLogList"), "FuelLogList");
const PlateSearchPage = page(() => import("../pages/fleet/PlateSearchPage"), "PlateSearchPage");
const ToolTransferList = page(() => import("../features/toolTransfers/ToolTransferList"), "ToolTransferList");
const ToolValuationList = page(
  () => import("../features/toolValuations/ToolValuationList"),
  "ToolValuationList",
);
const OverdueReportList = page(
  () => import("../features/overdueReport/OverdueReportList"),
  "OverdueReportList",
);

// Сторінки панелі для ролі. Те саме, але пунктами меню, описує layout/menuTree.js: тест звіряє обидва.
export const panelRoutes = (permissions) => {
  // Дані компанії: розробникові у своєму розділі сервер їх не віддає.
  const company = hasAccess(permissions, "operations");
  // Спільні записи довідників веде розробник застосунку, записи компанії — її адміністратор.
  const dictionaries = hasAccess(permissions, "catalog") || hasAccess(permissions, "system");

  return (
    <>
      <CustomRoutes>
        <Route path="/profile" element={<ProfilePage />} />
        {company && <Route path="/fleet-search" element={<PlateSearchPage />} />}
        {hasAccess(permissions, "system") && (
          <Route path="/detection-limit" element={<DetectionLimitPage />} />
        )}
        {hasAccess(permissions, "system") && <Route path="/translations" element={<TranslationsPage />} />}
        {hasAccess(permissions, "people") && <Route path="/sync-problems" element={<SyncProblemsPage />} />}
        {hasAccess(permissions, "people") && <Route path="/import" element={<ImportPage />} />}
        {/* Додаткові модулі: сторінки є завжди, але без увімкненого модуля сервер відповідає 404. */}
        {/* Адміністратор бачить модулі лише для читання: вмикає їх власник компанії. */}
        {hasAccess(permissions, "people") && <Route path="/modules" element={<ModulesPage />} />}
        {permissions === ROLE_OWNER && <Route path="/company" element={<CompanyPage />} />}
        <Route path="/dictionaries" element={<DictionariesPage />} />
        <Route path="/requests" element={<RequestsPage />} />
        {hasAccess(permissions, "people") && <Route path="/edit-policy" element={<EditPolicyPage />} />}
        {hasAccess(permissions, "reports") && (
          <Route path="/damage-reports" element={<DamageReportsPage />} />
        )}
        {hasAccess(permissions, "reports") && <Route path="/photo-checks" element={<PhotoChecksPage />} />}
        {hasAccess(permissions, "system") && <Route path="/showcase" element={<ShowcasePage />} />}
        <Route path="/contours" element={<ContoursPage />} />
        {permissions === ROLE_OWNER && <Route path="/developer-access" element={<DeveloperAccessPage />} />}
        {hasAccess(permissions, "system") && (
          <Route path="/developer-companies" element={<DeveloperCompaniesPage />} />
        )}
        {hasAccess(permissions, "people") && (
          <Route
            path="/work-time"
            element={
              <ModuleGate module={MODULES.workTime}>
                <WorkTimePage />
              </ModuleGate>
            }
          />
        )}
        {hasAccess(permissions, "people") && (
          <Route
            path="/work-reports"
            element={
              <ModuleGate module={MODULES.workReport}>
                <WorkReportsPage />
              </ModuleGate>
            }
          />
        )}
        {hasAccess(permissions, "people") && (
          <Route
            path="/rentals"
            element={
              <ModuleGate module={MODULES.toolRental}>
                <RentalsPage />
              </ModuleGate>
            }
          />
        )}
        {/* Статистика переїхала в «Огляд». */}
        <Route path="/statistics" element={<Navigate to="/" replace />} />
      </CustomRoutes>

      {/* --- Облік --- */}
      {/* show — екран історії: мапа + журнал подій + фото детекції. */}
      {company && (
        <Resource
          name="tools"
          list={ToolList}
          show={ToolShow}
          edit={hasAccess(permissions, "catalog") ? ToolEdit : undefined}
          create={hasAccess(permissions, "catalog") ? ToolCreate : undefined}
          options={{ label: tr("AdminApp.instrumenty") }}
        />
      )}

      {/* PUT /tool-assignments/{id} сервер не підтримує: замість Edit —
        перегляд із дією «термін повернення». */}
      {company && (
        <Resource
          name="tool-assignments"
          list={ToolAssignmentList}
          show={ToolAssignmentShow}
          create={hasAccess(permissions, "catalog") ? ToolAssignmentCreate : undefined}
          options={{ label: tr("AdminApp.vydachi") }}
        />
      )}

      {company && (
        <Resource
          name="tool-transfers"
          list={ToolTransferList}
          options={{ label: tr("AdminApp.peredachi") }}
        />
      )}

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
      {company && (
        <Resource
          name="vehicles"
          list={VehicleList}
          show={VehicleShow}
          edit={hasAccess(permissions, "catalog") ? VehicleEdit : undefined}
          create={hasAccess(permissions, "catalog") ? VehicleCreate : undefined}
          options={{ label: tr("AdminApp.tekhnika") }}
        />
      )}

      {/* Закріплення техніки: PUT сервер не має, повернення - окрема дія. */}
      {company && (
        <Resource
          name="vehicle-assignments"
          list={VehicleAssignmentList}
          create={hasAccess(permissions, "catalog") ? VehicleAssignmentCreate : undefined}
          options={{ label: tr("AdminApp.zakriplennia_tekhniky") }}
        />
      )}

      {company && (
        <Resource
          name="vehicle-transfers"
          list={VehicleTransferList}
          options={{ label: tr("AdminApp.peredachi_tekhniky") }}
        />
      )}

      {company && (
        <Resource
          name="vehicle-couplings"
          list={VehicleCouplingList}
          options={{ label: tr("AdminApp.zchipky") }}
        />
      )}

      {company && (
        <Resource
          name="vehicle-maintenance"
          list={VehicleMaintenanceList}
          edit={hasAccess(permissions, "catalog") ? VehicleMaintenanceEdit : undefined}
          create={hasAccess(permissions, "catalog") ? VehicleMaintenanceCreate : undefined}
          options={{ label: tr("AdminApp.to_i_remont") }}
        />
      )}

      {company && (
        <Resource
          name="vehicle-documents"
          list={VehicleDocumentList}
          edit={hasAccess(permissions, "catalog") ? VehicleDocumentEdit : undefined}
          create={hasAccess(permissions, "catalog") ? VehicleDocumentCreate : undefined}
          options={{ label: tr("AdminApp.dokumenty_tekhniky") }}
        />
      )}

      {company && (
        <Resource name="fuel-logs" list={FuelLogList} options={{ label: tr("AdminApp.zapravky") }} />
      )}

      {/* --- Довідники ---
        Статуси, типи дій і фото та ролі спільні для всіх компаній, тому тут
        вони лише для перегляду. */}
      {dictionaries && (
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

      {dictionaries && (
        <Resource
          name="brands"
          list={BrandList}
          edit={BrandEdit}
          create={BrandCreate}
          options={{ label: tr("AdminApp.brendy") }}
        />
      )}

      {dictionaries && (
        <Resource
          name="models"
          list={ModelList}
          edit={ModelEdit}
          create={ModelCreate}
          options={{ label: tr("AdminApp.modeli") }}
        />
      )}

      {dictionaries && (
        <Resource name="tool-statuses" list={ToolStatusList} options={{ label: tr("AdminApp.statusy") }} />
      )}

      {dictionaries && (
        <Resource
          name="vehicle-categories"
          list={VehicleCategoryList}
          edit={VehicleCategoryEdit}
          create={VehicleCategoryCreate}
          options={{ label: tr("AdminApp.katehorii_tekhniky") }}
        />
      )}

      {dictionaries && (
        <Resource
          name="vehicle-brands"
          list={VehicleBrandList}
          edit={VehicleBrandEdit}
          create={VehicleBrandCreate}
          options={{ label: tr("AdminApp.brendy_tekhniky") }}
        />
      )}

      {dictionaries && (
        <Resource
          name="vehicle-models"
          list={VehicleModelList}
          edit={VehicleModelEdit}
          create={VehicleModelCreate}
          options={{ label: tr("AdminApp.modeli_tekhniky") }}
        />
      )}

      {dictionaries && (
        <Resource
          name="vehicle-statuses"
          list={VehicleStatusList}
          options={{ label: tr("AdminApp.statusy_tekhniky") }}
        />
      )}

      {dictionaries && (
        <Resource
          name="vehicle-document-types"
          list={VehicleDocumentTypeList}
          edit={VehicleDocumentTypeEdit}
          create={VehicleDocumentTypeCreate}
          options={{ label: tr("AdminApp.typy_dokumentiv") }}
        />
      )}

      {dictionaries && (
        <Resource name="action-types" list={ActionTypeList} options={{ label: tr("AdminApp.typy_dii") }} />
      )}

      {/* --- Фото та розпізнавання --- */}
      {/* Фото й детекції незмінні: сервер дозволяє лише створення та видалення. */}
      {company && (
        <Resource
          name="tool-photos"
          list={ToolPhotoList}
          create={hasAccess(permissions, "catalog") ? ToolPhotoCreate : undefined}
          options={{ label: tr("AdminApp.foto_instrumentu") }}
        />
      )}

      {company && (
        <Resource
          name="detected-tools"
          list={DetectedToolList}
          create={hasAccess(permissions, "catalog") ? DetectedToolCreate : undefined}
          options={{ label: tr("AdminApp.rozpiznane") }}
        />
      )}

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

      {dictionaries && (
        <Resource name="photo-types" list={PhotoTypeList} options={{ label: tr("AdminApp.typy_foto") }} />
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

      {(dictionaries || hasAccess(permissions, "locations")) && (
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
        <Resource name="roles" list={RoleList} options={{ label: tr("AdminApp.roli") }} />
      )}
    </>
  );
};
