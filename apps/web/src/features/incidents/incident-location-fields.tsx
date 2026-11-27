"use client";
import { IncidentSelectField } from "./incident-fields";
import { useIncidentApartments } from "./use-incident-options";
import type { BuildingOption } from "./incidents.types";
export interface ReportLocation {
  buildingId: string;
  locationType: string;
  apartmentId: string;
}
interface Props {
  buildings: BuildingOption[];
  value: ReportLocation;
  onChange: (value: ReportLocation) => void;
  busy: boolean;
}

// Chọn vị trí từ các tòa và căn hộ cư dân đang có quyền truy cập.
export function IncidentLocationFields({ buildings, value, onChange, busy }: Props) {
  const { apartments, error } = useIncidentApartments(value.buildingId);
  return (
    <div className="space-y-4">
      <IncidentSelectField
        label="Tòa nhà xảy ra sự cố"
        value={value.buildingId}
        onChange={(buildingId) => onChange({ ...value, buildingId, apartmentId: "" })}
        disabled={busy}
        placeholder="Chọn tòa đang cư trú"
        options={buildings.map((item) => [item.id, `${item.code} · ${item.name}`])}
      />
      <IncidentSelectField
        label="Loại vị trí"
        value={value.locationType}
        onChange={(locationType) => onChange({ ...value, locationType, apartmentId: "" })}
        disabled={busy}
        options={[
          ["PRIVATE_UNIT", "Trong căn hộ"],
          ["COMMON_AREA", "Khu vực chung của tòa"],
        ]}
      />
      {value.locationType === "PRIVATE_UNIT" && (
        <IncidentSelectField
          label="Căn hộ xảy ra sự cố"
          value={value.apartmentId}
          onChange={(apartmentId) => onChange({ ...value, apartmentId })}
          disabled={busy || !value.buildingId}
          placeholder="Chọn căn hộ được liên kết"
          options={apartments.map((item) => [item.id, item.code])}
        />
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
