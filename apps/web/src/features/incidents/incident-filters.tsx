"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IncidentSelectField } from "./incident-fields";
import { PRIORITY_LABELS, STATUS_LABELS } from "./incidents.config";
import type { BuildingOption, CategoryOption } from "./incidents.types";
export interface IncidentFiltersValue {
  status: string;
  priority: string;
  buildingId: string;
  categoryCode: string;
  search: string;
}
interface Props {
  value: IncidentFiltersValue;
  onChange: (value: IncidentFiltersValue) => void;
  buildings: BuildingOption[];
  categories: CategoryOption[];
}

// Thêm lựa chọn tất cả cho các bộ lọc gửi lên server.
function allOptions(options: [string, string][]): [string, string][] {
  return [["all", "Tất cả"], ...options];
}

// Hiển thị bộ lọc thật, đặt lại trang khi người dùng thay đổi tiêu chí.
export function IncidentFilters({ value, onChange, buildings, categories }: Props) {
  // Cập nhật một trường lọc mà giữ các lựa chọn còn lại.
  const set = (key: keyof IncidentFiltersValue, field: string) => onChange({ ...value, [key]: field });
  return (
    <div className="grid gap-4 rounded-2xl border bg-card p-4 sm:grid-cols-2 xl:grid-cols-5">
      <div className="space-y-2">
        <Label htmlFor="incidentSearch">Tiêu đề / vị trí</Label>
        <Input
          id="incidentSearch"
          value={value.search}
          onChange={(event) => set("search", event.target.value)}
          maxLength={100}
          placeholder="Tìm phiếu…"
        />
      </div>
      <IncidentSelectField
        label="Trạng thái"
        value={value.status}
        onChange={(field) => set("status", field)}
        options={allOptions(Object.entries(STATUS_LABELS))}
      />
      <IncidentSelectField
        label="Mức ưu tiên"
        value={value.priority}
        onChange={(field) => set("priority", field)}
        options={allOptions(Object.entries(PRIORITY_LABELS))}
      />
      <IncidentSelectField
        label="Tòa nhà"
        value={value.buildingId}
        onChange={(field) => set("buildingId", field)}
        options={allOptions(buildings.map((item) => [item.id, item.name]))}
      />
      <IncidentSelectField
        label="Danh mục"
        value={value.categoryCode}
        onChange={(field) => set("categoryCode", field)}
        options={allOptions(categories.map((item) => [item.code, item.name]))}
      />
    </div>
  );
}
