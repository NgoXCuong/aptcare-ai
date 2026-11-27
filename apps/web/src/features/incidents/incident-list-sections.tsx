"use client";
import Link from "next/link";
import { Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IncidentBoard } from "./incident-board";
import type { IncidentPage } from "./incidents.types";

const descriptions: Record<string, string> = {
  RESIDENT: "Theo dõi phiếu của bạn trong phạm vi cư trú còn hiệu lực.",
  TECHNICIAN: "Các phiếu được phân công hiện hành trong tòa phụ trách.",
  ADMIN: "Quản lý, tiếp nhận, phân loại và điều phối sự cố trên toàn hệ thống.",
};

// Hiển thị tiêu đề và lối tạo phiếu đúng với vai trò đang đăng nhập.
export function IncidentListHeader({ role, reload }: { role: string; reload: () => Promise<void> }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="text-xs font-semibold tracking-wider text-primary">VẬN HÀNH CHUNG CƯ</p>
        <h1 className="mt-2 text-2xl font-bold">Sự cố & tiếp nhận</h1>
        <p className="mt-2 text-sm text-muted-foreground">{descriptions[role]}</p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={reload}>
          <RefreshCw size={15} />
          Làm mới
        </Button>
        {role === "RESIDENT" && (
          <Button asChild>
            <Link href="/dashboard/incidents/new">
              <Plus size={16} />
              Gửi sự cố
            </Link>
          </Button>
        )}
      </div>
    </header>
  );
}

// Hiển thị tổng kết và phân trang toàn bộ kết quả tìm kiếm.
function ListPagination({ data, setPage }: { data: IncidentPage; setPage: (page: number) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="text-sm text-muted-foreground">
        {data.items.length} phiếu trên trang / {data.total} kết quả
      </span>
      <div className="flex items-center gap-3">
        <Button variant="outline" disabled={data.page <= 1} onClick={() => setPage(data.page - 1)}>
          Trang trước
        </Button>
        <span className="text-sm">Trang {data.page}</span>
        <Button
          variant="outline"
          disabled={data.page * data.pageSize >= data.total}
          onClick={() => setPage(data.page + 1)}
        >
          Trang sau
        </Button>
      </div>
    </div>
  );
}

// Phân biệt trạng thái lỗi, đang tải và dữ liệu rỗng của bảng Kanban.
export function IncidentListResult({
  data,
  error,
  reload,
  setPage,
}: {
  data: IncidentPage | null;
  error: string;
  reload: () => Promise<void>;
  setPage: (page: number) => void;
}) {
  if (error)
    return (
      <div role="alert" className="rounded-xl border bg-card p-5">
        <p>{error}</p>
        <Button variant="link" onClick={reload}>
          Thử lại
        </Button>
      </div>
    );
  if (!data)
    return (
      <p role="status" className="py-12 text-center">
        Đang tải danh sách sự cố…
      </p>
    );
  return (
    <>
      <IncidentBoard items={data.items} />
      <ListPagination data={data} setPage={setPage} />
    </>
  );
}
