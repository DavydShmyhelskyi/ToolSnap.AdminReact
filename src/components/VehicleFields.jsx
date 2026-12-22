import { Typography } from "@mui/material";
import { useRecordContext, useGetOne, useGetList } from "react-admin";
import { StatusChip } from "./StatusChips";
import { statusTone } from "./tableTokens";
import { dictName, tr } from "../i18n";
import { prettyTitle } from "../utils/names";

export const VehicleStatusChipField = (props) => {
  const { source = "vehicleStatusId" } = props;
  const record = useRecordContext(props);
  const statusId = record?.[source];

  const { data, isLoading } = useGetOne(
    "vehicle-statuses",
    { id: statusId },
    { enabled: Boolean(statusId) }
  );

  if (!statusId) return <StatusChip label="—" />;
  if (isLoading) return <StatusChip label="…" />;

  const title = data?.title ?? tr("VehicleFields.nevidomo");
  // Мапінг статусів спільний з інструментом (StatusChips.statusTone).
  return <StatusChip label={prettyTitle(dictName(statusId, title))} tone={statusTone(title)} />;
};
VehicleStatusChipField.defaultProps = { label: tr("VehicleFields.status") };

// Активне закріплення техніки: сервер не має поля «хто за кермом»,
// тому шукаємо незакрите закріплення у списку.
const useActiveVehicleAssignment = (vehicleId) => {
  const { data, isLoading } = useGetList(
    "vehicle-assignments",
    { pagination: { page: 1, perPage: 1000 }, sort: { field: "takenAt", order: "DESC" } },
    { enabled: Boolean(vehicleId) }
  );

  const assignment = (data ?? []).find((a) => a.vehicleId === vehicleId && !a.returnedAt);
  return { assignment, isLoading };
};

export const VehicleAvailabilityField = (props) => {
  const record = useRecordContext(props);
  const { assignment, isLoading } = useActiveVehicleAssignment(record?.id);

  if (!record) return null;
  if (isLoading) return <StatusChip label="…" />;
  if (!assignment) return <StatusChip label={tr("VehicleFields.vilna")} tone="success" />;
  if (assignment.isOverdue) return <StatusChip label={tr("VehicleFields.prostrocheno")} tone="error" />;
  return <StatusChip label={tr("VehicleFields.zakriplena")} tone="info" />;
};
VehicleAvailabilityField.defaultProps = { label: tr("VehicleFields.zakriplennia") };

export const VehicleDriverField = (props) => {
  const record = useRecordContext(props);
  const { assignment } = useActiveVehicleAssignment(record?.id);
  const { data: user } = useGetOne(
    "users",
    { id: assignment?.userId },
    { enabled: Boolean(assignment?.userId) }
  );

  if (!record) return null;
  if (!assignment) {
    return (
      <Typography variant="body2" color="text.secondary">
        —
      </Typography>
    );
  }

  return <Typography variant="body2">{user?.fullName ?? "…"}</Typography>;
};
VehicleDriverField.defaultProps = { label: tr("VehicleFields.vodii") };

// Зчіпка: показуємо, з чим саме зчеплена одиниця техніки.
export const VehicleCouplingField = (props) => {
  const record = useRecordContext(props);
  const { data } = useGetList(
    "vehicle-couplings",
    { pagination: { page: 1, perPage: 1000 } },
    { enabled: Boolean(record?.id) }
  );

  const coupling = (data ?? []).find(
    (c) => !c.uncoupledAt && (c.tractorVehicleId === record?.id || c.trailerVehicleId === record?.id)
  );

  if (!record || !coupling) return null;

  const isTractor = coupling.tractorVehicleId === record.id;
  return <StatusChip label={isTractor ? tr("VehicleFields.z_prychepom") : tr("VehicleFields.u_zchiptsi")} tone="info" />;
};
VehicleCouplingField.defaultProps = { label: tr("VehicleFields.zchipka") };
