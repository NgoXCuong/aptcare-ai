"use client";
import { useDeferredValue, useState } from "react";
import { useSession } from "@/features/auth/session-gate";
import { IncidentListHeader, IncidentListResult } from "./incident-list-sections";
import { IncidentFilters, type IncidentFiltersValue } from "./incident-filters";
import { useIncidentList } from "./use-incident-list";
import { useIncidentOptions } from "./use-incident-options";

// Tạo query danh sách có giới hạn, không gửi giá trị placeholder của bộ lọc.
function filterQuery(value: IncidentFiltersValue, page: number) {
  const query = new URLSearchParams({ page: String(page) });
  for (const [key, text] of Object.entries(value)) if (text && text !== "all") query.set(key, text);
  return query.toString();
}

// Kết nối bảng Kanban với dữ liệu API và phân trang toàn bộ kết quả tìm kiếm.
export function IncidentsPanel() {
  const user = useSession();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<IncidentFiltersValue>({
    search: "",
    status: "all",
    priority: "all",
    buildingId: "all",
    categoryCode: "all",
  });
  const deferredFilters = useDeferredValue(filters);
  const { data, error, reload } = useIncidentList(filterQuery(deferredFilters, page));
  const { options, error: optionError } = useIncidentOptions();
  return (
    <div className="min-w-0 space-y-5">
      <IncidentListHeader role={user.role} reload={reload} />
      {optionError && (
        <p role="alert" className="text-sm text-destructive">
          {optionError}
        </p>
      )}
      <IncidentFilters
        value={filters}
        onChange={(value) => {
          setPage(1);
          setFilters(value);
        }}
        buildings={options?.buildings ?? []}
        categories={options?.categories ?? []}
      />
      <p className="text-sm text-muted-foreground">
        {data ? `${data.total} phiếu phù hợp · Trang ${data.page}.` : "Đang tải phiếu…"} Các cột và số đếm thể hiện
        phiếu trên trang hiện tại.
      </p>
      <IncidentListResult data={data} error={error} reload={reload} setPage={setPage} />
    </div>
  );
}
