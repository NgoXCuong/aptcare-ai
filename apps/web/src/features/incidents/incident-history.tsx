"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { incidentDate, PRIORITY_LABELS, STATUS_LABELS } from "./incidents.config";
import type { HistoryItem, IncidentHistory as HistoryPage } from "./incidents.types";

const events: Record<string, string> = {
  CREATED: "Đã gửi phiếu",
  STATUS: "Đổi trạng thái",
  CATEGORY: "Cập nhật danh mục",
  PRIORITY: "Cập nhật ưu tiên",
  ASSIGNMENT: "Phân công kỹ thuật viên",
  WORKLOG: "Tiến độ xử lý",
  COST: "Cập nhật chi phí",
};

const fundingLabels: Record<string, string> = {
  UNDETERMINED: "Chờ xác định",
  MAINTENANCE_FUND: "Kinh phí bảo trì",
  OPERATING_FUND: "Kinh phí vận hành",
  OWNER_OCCUPANT: "Chủ sở hữu / Cư dân",
  WARRANTY: "Bảo hành",
  OTHER: "Nguồn khác",
};

// Định dạng chi tiết bản ghi thay đổi chi phí sang chuỗi tiếng Việt dễ đọc.
function formatCostChange(data: Record<string, unknown>) {
  const fmt = (v: unknown) =>
    v === null || v === undefined ? "chưa xác định" : `${new Intl.NumberFormat("vi-VN").format(Number(v))} đ`;
  const est = data.estimated ?? data.estimatedCost;
  const act = data.actual ?? data.actualCost;
  const srcKey = String(data.source ?? data.fundingSource ?? "UNDETERMINED");
  const confirmed = Boolean(data.confirmed_at ?? data.confirmed);
  return `Dự kiến: ${fmt(est)} · Thực tế: ${fmt(act)} · Nguồn: ${fundingLabels[srcKey] || srcKey}${confirmed ? " (Đã xác nhận)" : ""}`;
}

// Trình bày thay đổi công khai bằng nhãn nghiệp vụ, không đổ JSON kỹ thuật lên màn hình.
function historyChange(item: HistoryItem) {
  if (typeof item.newData.message === "string") return item.newData.message;
  if (item.eventType === "COST") return formatCostChange(item.newData);
  const key = item.eventType === "CATEGORY" ? "category" : item.eventType === "PRIORITY" ? "priority" : "status";
  const previous = item.oldData?.[key];
  const next = item.newData[key];
  const labels = key === "status" ? STATUS_LABELS : key === "priority" ? PRIORITY_LABELS : {};
  const text = (value: unknown) => (typeof value === "string" ? labels[value] || value : "Chưa phân loại");
  return previous ? `${text(previous)} → ${text(next)}` : text(next);
}

// Hiển thị lịch sử theo từng trang với actor, thời gian và lý do đã lưu tại backend.
export function IncidentHistory({ data, onPage }: { data: HistoryPage; onPage: (page: number) => void }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Lịch sử xử lý</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ol className="space-y-4">
          {data.items.map((item) => (
            <li key={item.id} className="border-l-2 border-primary/30 pl-4">
              <p className="text-sm font-semibold">{events[item.eventType] || item.eventType}</p>
              <p className="mt-1 text-sm">{historyChange(item)}</p>
              {item.reason && <p className="mt-1 whitespace-pre-wrap break-words text-sm">{item.reason}</p>}
              <p className="mt-2 text-xs text-muted-foreground">
                {item.actorName} · {incidentDate(item.createdAt)}
              </p>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="sm" disabled={data.page <= 1} onClick={() => onPage(data.page - 1)}>
            Lịch sử trước
          </Button>
          <span className="text-xs">
            Trang {data.page} · {data.total} thay đổi
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={data.page * data.pageSize >= data.total}
            onClick={() => onPage(data.page + 1)}
          >
            Lịch sử sau
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
