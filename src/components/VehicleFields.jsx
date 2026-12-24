import { Typography } from "@mui/material";
import { useRecordContext, useGetList, useReference } from "react-admin";
import { useOpenAssignment } from "./useActiveAssignment";
import { StatusChip } from "./StatusChips";
import { statusTone } from "./tableTokens";
import { tr } from "../i18n";

export const VehicleStatusChipField = (props) => {
  const { source = "vehicleStatusId" } = props;
  const record = useRecordContext(props);
  const statusId = record?.[source];

  const { referenceRecord: data, isLoading } = useReference({
    reference: "vehicle-statuses",
    id: statusId,
    options: { enabled: Boolean(statusId) },
  });

  if (!statusId) return <StatusChip label="—" />;
  if (isLoading) return <StatusChip label="…" />;

  const title = data?.title ?? tr("VehicleFields.nevidomo");
  // Мапінг статусів спільний з інструментом (StatusChips.statusTone).
  return <StatusChip label={title} tone={statusTone(data?.canonicalTitle ?? title)} />;
};
VehicleStatusChipField.defaultProps = { label: tr("VehicleFields.status") };

const useActiveVehicleAssignment = (vehicleId) =>
  useOpenAssignment("vehicle-assignments", "vehicleId", vehicleId);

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
  const { referenceRecord: user } = useReference({
    reference: "users",
    id: assignment?.userId,
    options: { enabled: Boolean(assignment?.userId) },
  });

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
    { enabled: Boolean(record?.id) },
  );

  const coupling = (data ?? []).find(
    (c) => !c.uncoupledAt && (c.tractorVehicleId === record?.id || c.trailerVehicleId === record?.id),
  );

  if (!record || !coupling) return null;

  const isTractor = coupling.tractorVehicleId === record.id;
  return (
    <StatusChip
      label={isTractor ? tr("VehicleFields.z_prychepom") : tr("VehicleFields.u_zchiptsi")}
      tone="info"
    />
  );
};
VehicleCouplingField.defaultProps = { label: tr("VehicleFields.zchipka") };
