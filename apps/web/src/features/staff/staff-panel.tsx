"use client";
import { useDeferredValue, useState } from "react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth/session-gate";
import { useIncidentOptions } from "@/features/incidents/use-incident-options";
import { StaffFilters, type StaffFiltersValue } from "./staff-filters";
import { useStaffList } from "./use-staff-list";
import { StaffTable } from "./staff-table";
import { StaffEditDialog } from "./staff-edit-dialog";
import type { StaffItem, StaffPage } from "./staff.types";

// Chuyển bộ lọc thành query thực, không gửi placeholder tất cả lên API.
function staffQuery(filters: StaffFiltersValue, page: number) {
  const query = new URLSearchParams({ page: String(page) });
  for (const [key, value] of Object.entries(filters)) if (value && value !== "all") query.set(key, value);
  return query.toString();
}

// Hiển thị bảng, tải/lỗi và phân trang riêng để component trang chỉ giữ trạng thái.
interface ResultsProps {
  data: StaffPage | null;
  error: string;
  reload: () => Promise<void>;
  edit: (item: StaffItem) => void;
  page: (value: number) => void;
}
// Hiển thị bảng cùng trạng thái tải/lỗi từ API.
function StaffResults({ data, error, reload, edit, page }: ResultsProps) {
  if (error)
    return (
      <div role="alert">
        <p>{error}</p>
        <Button variant="link" onClick={reload}>
          Thử lại
        </Button>
      </div>
    );
  if (!data) return <p role="status">Đang tải hồ sơ kỹ thuật viên…</p>;
  return <StaffTable data={data} edit={edit} onPageChange={page} />;
}

// Hiển thị tiêu đề nhân sự và nút đọc lại dữ liệu hiện hành.
function StaffHeader({ self, reload }: { self: boolean; reload: () => Promise<void> }) {
  return (
    <header className="flex flex-wrap justify-between gap-3">
      <div>
        <p className="text-xs font-semibold text-primary">NHÂN SỰ VẬN HÀNH</p>
        <h1 className="mt-2 text-2xl font-bold">Kỹ thuật viên</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {self
            ? "Cập nhật trạng thái nhận việc của bạn."
            : "Quản lý chuyên môn chính, sẵn sàng và khối lượng việc đang phụ trách."}
        </p>
      </div>
      <Button variant="outline" onClick={reload}>
        Làm mới danh sách
      </Button>
    </header>
  );
}

// Quản lý kỹ thuật viên theo vai trò và dữ liệu vận hành thực tế.
export function StaffPanel() {
  const user = useSession();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<StaffFiltersValue>({
    search: "",
    buildingId: "all",
    categoryCode: "all",
    available: "all",
  });
  const [editing, setEditing] = useState<StaffItem | null>(null);
  const deferred = useDeferredValue(filters);
  const { data, error, reload } = useStaffList(staffQuery(deferred, page), user.role !== "RESIDENT");
  const { options } = useIncidentOptions();
  if (user.role === "RESIDENT") return <p role="alert">Bạn không có quyền quản lý kỹ thuật viên.</p>;
  return (
    <div className="space-y-5">
      <StaffHeader self={user.role === "TECHNICIAN"} reload={reload} />
      <StaffFilters
        value={filters}
        set={(value) => {
          setPage(1);
          setFilters(value);
        }}
        buildings={options?.buildings ?? []}
        categories={options?.categories ?? []}
      />
      <StaffResults data={data} error={error} reload={reload} edit={setEditing} page={setPage} />
      {editing && (
        <StaffEditDialog
          item={editing}
          categories={options?.categories ?? []}
          self={user.role === "TECHNICIAN"}
          close={() => setEditing(null)}
          reload={reload}
        />
      )}
    </div>
  );
}
