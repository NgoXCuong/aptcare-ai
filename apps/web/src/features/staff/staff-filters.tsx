"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IncidentSelectField } from "@/features/incidents/incident-fields";
import type { BuildingOption, CategoryOption } from "@/features/incidents/incidents.types";

export interface StaffFiltersValue {
  search: string;
  buildingId: string;
  categoryCode: string;
  available: string;
}
interface Props {
  value: StaffFiltersValue;
  set: (value: StaffFiltersValue) => void;
  buildings: BuildingOption[];
  categories: CategoryOption[];
}

// Cập nhật bộ lọc server theo tên, tòa, chuyên môn và trạng thái nhận việc.
export function StaffFilters({ value, set, buildings, categories }: Props) {
  return (
    <div className="grid gap-4 rounded-2xl border bg-card p-4 sm:grid-cols-2 xl:grid-cols-4">
      <div className="space-y-2">
        <Label htmlFor="staffSearch">Tên kỹ thuật viên</Label>
        <Input
          id="staffSearch"
          value={value.search}
          maxLength={100}
          onChange={(event) => set({ ...value, search: event.target.value })}
        />
      </div>
      <IncidentSelectField
        label="Tòa phụ trách"
        value={value.buildingId}
        onChange={(buildingId) => set({ ...value, buildingId })}
        options={[["all", "Tất cả"], ...buildings.map((item): [string, string] => [item.id, item.name])]}
      />
      <IncidentSelectField
        label="Chuyên môn"
        value={value.categoryCode}
        onChange={(categoryCode) => set({ ...value, categoryCode })}
        options={[["all", "Tất cả"], ...categories.map((item): [string, string] => [item.code, item.name])]}
      />
      <IncidentSelectField
        label="Sẵn sàng"
        value={value.available}
        onChange={(available) => set({ ...value, available })}
        options={[
          ["all", "Tất cả"],
          ["true", "Sẵn sàng"],
          ["false", "Tạm ngừng"],
        ]}
      />
    </div>
  );
}
