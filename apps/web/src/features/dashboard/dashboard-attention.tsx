import Link from "next/link";
import { ArrowRight, CircleCheck, Inbox } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Role } from "@/features/auth/session";
import { STATUS_LABELS, PRIORITY_LABELS, incidentDate } from "@/features/incidents/incidents.config";
import { DASHBOARD_COPY } from "./dashboard.config";
import type { DashboardData } from "./dashboard.types";

// Hiển thị phiếu cần hành động, ưu tiên khẩn cấp và phiếu chờ lâu trên toàn phạm vi.
export function DashboardAttention({ data, role }: { data: DashboardData; role: Role }) {
  return <Card className="min-w-0 rounded-2xl shadow-xs">
    <CardHeader><div className="flex items-center justify-between gap-3">
      <CardTitle className="flex items-center gap-2"><Inbox size={18} className="text-primary" />{DASHBOARD_COPY[role].attention}</CardTitle>
      <Badge variant="secondary">{data.needsAction}</Badge>
    </div><CardDescription>Ưu tiên phiếu khẩn cấp, sau đó đến các phiếu đã chờ lâu hơn.</CardDescription></CardHeader>
    <CardContent className="space-y-3">
      {!data.attention.length && <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
        <CircleCheck size={30} className="text-emerald-600 dark:text-emerald-400" />{DASHBOARD_COPY[role].empty}
      </div>}
      {data.attention.map((item) => <Link key={item.id} href={`/dashboard/incidents/${item.id}`} className="group flex min-w-0 items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-ring">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs"><span className="font-semibold text-primary">#{item.ticketNo}</span>
            <Badge variant={item.priority === "CRITICAL" ? "destructive" : "outline"}>{PRIORITY_LABELS[item.priority]}</Badge>
            <span className="text-muted-foreground">{STATUS_LABELS[item.status]}</span></div>
          <p className="truncate text-sm font-semibold group-hover:text-primary">{item.title}</p>
          <p className="truncate text-xs text-muted-foreground">{item.building.code}{item.apartment ? ` · ${item.apartment.code}` : " · Khu vực chung"} · {incidentDate(item.createdAt)}</p>
        </div><ArrowRight size={17} className="shrink-0 text-muted-foreground group-hover:text-primary" />
      </Link>)}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
        <span>{data.attention.length} / {data.needsAction} phiếu cần hành động</span>
        <Button asChild variant="link" size="sm"><Link href="/dashboard/incidents">Mở bảng sự cố<ArrowRight size={14} /></Link></Button>
      </div>
    </CardContent>
  </Card>;
}
