"use client";
import Link from "next/link";
import { ArrowRight, Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardPageHeader } from "@/components/dashboard-header";
import { useSession } from "@/features/auth/session-gate";
import { DashboardMetrics } from "./dashboard-metrics";
import { DashboardAttention } from "./dashboard-attention";
import { DashboardStatus } from "./dashboard-status";
import { DashboardActivity } from "./dashboard-activity";
import { DashboardActions } from "./dashboard-actions";
import { DASHBOARD_COPY } from "./dashboard.config";
import { useDashboard } from "./use-dashboard";

// Tổng quan vận hành theo vai trò, chỉ hiển thị chỉ số và công việc từ API thật.
export function OperationsDashboard() {
  const user = useSession();
  const { data, error, loading, reload } = useDashboard();
  const copy = DASHBOARD_COPY[user.role];
  return <div className="min-w-0 space-y-5">
    <DashboardPageHeader eyebrow="Nhịp vận hành AptCare" title={copy.title} description={`Xin chào ${user.fullName}. ${copy.scope}`}
      actions={<>
        <Button variant="outline" size="sm" aria-label="Làm mới tổng quan" onClick={reload} disabled={loading}><RefreshCw size={15} className={loading ? "animate-spin" : ""} /></Button>
        <Button asChild size="sm"><Link href={user.role === "RESIDENT" ? "/dashboard/incidents/new" : "/dashboard/incidents"}>
          {user.role === "RESIDENT" ? <Plus size={15} /> : <ArrowRight size={15} />}{user.role === "RESIDENT" ? "Báo sự cố" : user.role === "TECHNICIAN" ? "Mở công việc" : "Mở bảng điều phối"}
        </Link></Button>
      </>} />
    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}<Button size="sm" variant="outline" onClick={reload}>Thử lại</Button></div>}
    <DashboardMetrics data={data} role={user.role} />
    {!data && !error && <div role="status" className="rounded-2xl border bg-card p-12 text-center text-sm text-muted-foreground">Đang chuẩn bị tổng quan vận hành…</div>}
    {data && <>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"><span>{data.total} phiếu trong phạm vi của bạn · Số liệu trên toàn bộ kết quả</span>
        <span>Cập nhật {new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", timeStyle: "short" }).format(new Date(data.generatedAt))}</span></div>
      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]"><DashboardAttention data={data} role={user.role} /><DashboardStatus data={data} /></div>
      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]"><DashboardActivity data={data} /><DashboardActions data={data} role={user.role} /></div>
    </>}
  </div>;
}
