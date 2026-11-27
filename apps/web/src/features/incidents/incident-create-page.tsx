"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth/session-gate";
import { useIncidentOptions } from "./use-incident-options";
import { IncidentCreateForm } from "./incident-create-form";

// Cung cấp trạng thái tải, lỗi và chưa có quyền cư trú trước khi hiện form tạo phiếu.
export function IncidentCreatePage() {
  const user = useSession();
  const { options, error } = useIncidentOptions();
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Button asChild variant="outline">
        <Link href="/dashboard/incidents">← Danh sách sự cố</Link>
      </Button>
      <div>
        <p className="text-xs font-semibold text-primary">TIẾP NHẬN SỰ CỐ</p>
        <h1 className="mt-2 text-2xl font-bold">Gửi phiếu sự cố</h1>
        <p className="mt-2 text-sm text-muted-foreground">Cung cấp thông tin để ban quản lý kiểm tra và tiếp nhận.</p>
      </div>
      {user.role !== "RESIDENT" ? (
        <p role="alert">Chức năng này dành cho cư dân.</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : !options ? (
        <p role="status">Đang tải vị trí cư trú…</p>
      ) : !options.buildings.length ? (
        <div className="space-y-4 rounded-2xl border bg-card p-5">
          <p>Bạn chưa có liên kết căn hộ còn hiệu lực. Hãy kiểm tra yêu cầu cư trú trước khi gửi phiếu.</p>
          <Button asChild>
            <Link href="/dashboard">Xem thông tin cư trú</Link>
          </Button>
        </div>
      ) : (
        <IncidentCreateForm buildings={options.buildings} categories={options.categories} />
      )}
    </div>
  );
}
