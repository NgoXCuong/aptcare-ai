"use client";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useSession } from "@/features/auth/session-gate";
import { useIncidentDetail } from "./use-incident-detail";
import { useIncidentOptions } from "./use-incident-options";
import { ACTION_LABELS, incidentDate, PRIORITY_LABELS, STATUS_LABELS } from "./incidents.config";
import { IncidentActionDialog } from "./incident-action-dialog";
import { IncidentHistory } from "./incident-history";
import { AssignmentPanel } from "@/features/assignments/assignment-panel";
import { IncidentResolution } from "./incident-resolution";
import { IncidentImages } from "./incident-images";
import { IncidentComments } from "./incident-comments";
import { IncidentCostCard } from "./incident-cost-card";
import { IncidentFeedbackCard } from "./incident-feedback-card";
import type { IncidentDetail } from "./incidents.types";

// Trình bày vị trí, người báo và thời điểm tiếp nhận của phiếu.
function IncidentMetadata({ item }: { item: IncidentDetail }) {
  return (
    <dl className="grid gap-4 text-sm sm:grid-cols-2">
      <div>
        <dt className="text-muted-foreground">Vị trí</dt>
        <dd className="mt-1 font-semibold">
          {item.building.name} · {item.apartment?.code || "Khu vực chung"}
        </dd>
        <dd className="mt-1 break-words">{item.locationDescription}</dd>
      </div>
      <div>
        <dt className="text-muted-foreground">Người báo</dt>
        <dd className="mt-1 font-semibold">{item.reporterName}</dd>
        <dd className="mt-1">Gửi lúc {incidentDate(item.createdAt)}</dd>
      </div>
      <div>
        <dt className="text-muted-foreground">Danh mục</dt>
        <dd className="mt-1">{item.category?.name || "Chưa phân loại"}</dd>
      </div>
      <div>
        <dt className="text-muted-foreground">Phản hồi đầu tiên</dt>
        <dd className="mt-1">{item.firstRespondedAt ? incidentDate(item.firstRespondedAt) : "Chưa tiếp nhận"}</dd>
      </div>
    </dl>
  );
}

// Tóm tắt phiếu và hành động được backend cho phép trên phiên bản đang xem.
function DetailSummary({ item, onAction }: { item: IncidentDetail; onAction: (action: string) => void }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">#{item.ticketNo}</Badge>
          <Badge>{STATUS_LABELS[item.status]}</Badge>
          <Badge variant="secondary">Ưu tiên: {PRIORITY_LABELS[item.priority]}</Badge>
          {item.resolutionDueAt && (
            <Badge variant={item.isOverdue ? "destructive" : "outline"}>
              {item.isOverdue ? "Quá hạn SLA" : `Hạn SLA: ${incidentDate(item.resolutionDueAt)}`}
            </Badge>
          )}
        </div>
        <h1 className="mt-3 break-words text-2xl font-bold">{item.title}</h1>
      </CardHeader>
      <CardContent className="space-y-5">
        <IncidentMetadata item={item} />
        <section>
          <h2 className="mb-2 text-sm font-semibold">Mô tả hiện trạng</h2>
          <p className="whitespace-pre-wrap break-words text-sm leading-7">{item.description}</p>
        </section>
        <IncidentResolution item={item} />
        {item.actions.length > 0 && (
          <div className="flex flex-wrap gap-2 border-t pt-4">
            {item.actions.map((action) => (
              <Button
                key={action}
                variant={action === "RECEIVED" ? "default" : "outline"}
                onClick={() => onAction(action)}
              >
                {ACTION_LABELS[action]}
              </Button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Cung cấp đường quay lại và nút đọc phiên bản mới nhất của phiếu.
function DetailNavigation({ reload }: { reload: () => Promise<void> }) {
  return (
    <div className="flex flex-wrap justify-between gap-3">
      <Button asChild variant="outline">
        <Link href="/dashboard/incidents">← Danh sách sự cố</Link>
      </Button>
      <Button variant="outline" onClick={reload}>
        Làm mới phiếu
      </Button>
    </div>
  );
}

// Kết nối màn chi tiết với lịch sử, ảnh và workflow, xử lý lỗi quyền/phiếu không tồn tại.
export function IncidentDetailPage({ id }: { id: string }) {
  const user = useSession();
  const [page, setPage] = useState(1);
  const [action, setAction] = useState<string | null>(null);
  const { data, error, reload } = useIncidentDetail(id, page);
  const { options } = useIncidentOptions();
  const canUpload =
    user.role === "RESIDENT" && !!data && !["CLOSED", "REJECTED", "CANCELLED"].includes(data.item.status);
  return (
    <div className="space-y-5">
      <DetailNavigation reload={reload} />
      {error ? (
        <div role="alert" className="rounded-2xl border bg-card p-6">
          <p>{error}</p>
          <Button variant="link" onClick={reload}>
            Thử lại
          </Button>
        </div>
      ) : !data ? (
        <p role="status">Đang tải chi tiết phiếu…</p>
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]">
          <div className="space-y-5">
            <DetailSummary item={data.item} onAction={setAction} />
            <AssignmentPanel item={data.item} assignment={data.assignment} reload={reload} />
            <IncidentCostCard item={data.item} onChanged={reload} />
            <IncidentFeedbackCard item={data.item} onChanged={reload} />
            <IncidentImages id={id} items={data.images} canUpload={canUpload} onChanged={reload} />
            <IncidentComments incidentId={id} status={data.item.status} />
          </div>
          <IncidentHistory data={data.history} onPage={setPage} />
        </div>
      )}
      {data && action && (
        <IncidentActionDialog
          item={data.item}
          action={action}
          categories={options?.categories ?? []}
          onClose={() => setAction(null)}
          onChanged={reload}
        />
      )}
    </div>
  );
}
