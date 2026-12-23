import { CustomRoutes, Resource } from "react-admin";
import { Navigate, Route } from "react-router-dom";
import { hasAccess, ROLE_OWNER } from "../utils/roles";
import { tr } from "../i18n";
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
import { ToolList } from "../features/tools/ToolList";
import { ToolEdit } from "../features/tools/ToolEdit";
import { ToolShow } from "../features/tools/ToolShow";
import { ToolCreate } from "../features/tools/ToolCreate";
import { ActionTypeList } from "../features/action-types/ActionTypeList";
import { LocationTypeList } from "../features/locationTypes/LocationTypeList";
import { LocationTypeEdit } from "../features/locationTypes/LocationTypeEdit";
import { LocationTypeCreate } from "../features/locationTypes/LocationTypeCreate";
import { RoleList } from "../features/roles/RoleList";
import { PhotoTypeList } from "../features/photoTypes/PhotoTypeList";
import { ToolStatusList } from "../features/toolStatuses/ToolStatusList";
import { ModelList } from "../features/models/ModelList";
import { ModelEdit } from "../features/models/ModelEdit";
import { ModelCreate } from "../features/models/ModelCreate";
import { BrandList } from "../features/brands/BrandList";
import { BrandEdit } from "../features/brands/BrandEdit";
import { BrandCreate } from "../features/brands/BrandCreate";
import { ToolTypeList } from "../features/toolTypes/ToolTypeList";
import { ToolTypeEdit } from "../features/toolTypes/ToolTypeEdit";
import { ToolTypeCreate } from "../features/toolTypes/ToolTypeCreate";
import { PhotoSessionList } from "../features/photoSessions/PhotoSessionList";
import { PhotoSessionCreate } from "../features/photoSessions/PhotoSessionCreate";
import { PhotoForDetectionList } from "../features/photoForDetections/PhotoForDetectionList";
import { PhotoForDetectionCreate } from "../features/photoForDetections/PhotoForDetectionCreate";
import { UserList } from "../features/users/UserList";
import { UserEdit } from "../features/users/UserEdit";
import { UserCreate } from "../features/users/UserCreate";
import { ToolPhotoList } from "../features/toolPhotos/ToolPhotoList";
import { ToolPhotoCreate } from "../features/toolPhotos/ToolPhotoCreate";
import { ToolAssignmentList } from "../features/toolAssignments/ToolAssignmentList";
import { ToolAssignmentShow } from "../features/toolAssignments/ToolAssignmentShow";
import { ToolAssignmentCreate } from "../features/toolAssignments/ToolAssignmentCreate";
import { DetectedToolList } from "../features/detectedTools/DetectedToolList";
import { DetectedToolCreate } from "../features/detectedTools/DetectedToolCreate";
import { LocationList } from "../features/locations/LocationList";
import { LocationEdit } from "../features/locations/LocationEdit";
import { LocationCreate } from "../features/locations/LocationCreate";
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
import { ToolTransferList } from "../features/toolTransfers/ToolTransferList";
import { ToolValuationList } from "../features/toolValuations/ToolValuationList";
import { OverdueReportList } from "../features/overdueReport/OverdueReportList";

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

    {company && <Resource name="tool-transfers" list={ToolTransferList} options={{ label: tr("AdminApp.peredachi") }} />}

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

    {company && <Resource name="fuel-logs" list={FuelLogList} options={{ label: tr("AdminApp.zapravky") }} />}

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
      <Resource
        name="tool-statuses"
        list={ToolStatusList}
        options={{ label: tr("AdminApp.statusy") }}
      />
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
      <Resource
        name="action-types"
        list={ActionTypeList}
        options={{ label: tr("AdminApp.typy_dii") }}
      />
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
      <Resource
        name="roles"
        list={RoleList}
        options={{ label: tr("AdminApp.roli") }}
      />
    )}
  </>
  );
};
