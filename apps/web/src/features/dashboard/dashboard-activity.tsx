import Link from "next/link";
import { History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { incidentDate, STATUS_LABELS } from "@/features/incidents/incidents.config";
import { EVENT_LABELS } from "./dashboard.config";
import type { DashboardData } from "./dashboard.types";

// Hiển thị hoạt động công khai gần đây, giới hạn bằng cùng policy truy cập phiếu.
export function DashboardActivity({ data }: { data: DashboardData }) {
  return <Card className="min-w-0 rounded-2xl shadow-xs">
    <CardHeader><CardTitle className="flex items-center gap-2"><History size={18} className="text-primary" />Hoạt động gần đây</CardTitle>
      <CardDescription>Các cập nhật mới nhất trên phiếu bạn có quyền xem.</CardDescription></CardHeader>
    <CardContent>
      {!data.activity.length && <p className="py-8 text-center text-sm text-muted-foreground">Chưa có hoạt động để hiển thị.</p>}
      <ol className="space-y-4">
        {data.activity.map((item) => <li key={item.id} className="flex gap-3">
          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
          <div className="min-w-0 flex-1 border-b pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs"><strong>{EVENT_LABELS[item.eventType] ?? "Cập nhật phiếu"}</strong>
              <time dateTime={item.createdAt} className="text-muted-foreground">{incidentDate(item.createdAt)}</time></div>
            <Link href={`/dashboard/incidents/${item.incident.id}`} className="mt-1 block truncate text-sm font-medium hover:text-primary">#{item.incident.ticketNo} · {item.incident.title}</Link>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span>{item.actorName}</span><Badge variant="outline">{STATUS_LABELS[item.incident.status]}</Badge></div>
          </div>
        </li>)}
      </ol>
    </CardContent>
  </Card>;
}
