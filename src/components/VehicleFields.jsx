import { Typography } from "@mui/material";
import { useRecordContext, useGetOne, useGetList } from "react-admin";
import { StatusChip } from "./StatusChips";

// Статуси техніки - рядки з довідника, тому колір добираємо за ключовими словами.
const colorForVehicleStatus = (title = "") => {
  const value = title.toLowerCase();
  if (/(робот|експлуат|готов)/.test(value)) return "success";
  if (/(то|обслугов|сервіс)/.test(value)) return "warning";
  if (/(ремонт|поломк)/.test(value)) return "error";
  if (/(простій|консерв)/.test(value)) return "info";
  if (/(списан|утиліз)/.test(value)) return "default";
  return "default";
};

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

  const title = data?.title ?? "невідомо";
  return <StatusChip label={title} color={colorForVehicleStatus(title)} />;
};
VehicleStatusChipField.defaultProps = { label: "Статус" };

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
  if (!assignment) return <StatusChip label="Вільна" color="success" />;
  if (assignment.isOverdue) return <StatusChip label="Прострочено" color="error" />;
  return <StatusChip label="Закріплена" color="warning" />;
};
VehicleAvailabilityField.defaultProps = { label: "Закріплення" };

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
      <Typography variant="body2" color="text.disabled">
        —
      </Typography>
    );
  }

  return <Typography variant="body2">{user?.fullName ?? "…"}</Typography>;
};
VehicleDriverField.defaultProps = { label: "Водій" };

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
  return <StatusChip label={isTractor ? "З причепом" : "У зчіпці"} color="info" variant="outlined" />;
};
VehicleCouplingField.defaultProps = { label: "Зчіпка" };
