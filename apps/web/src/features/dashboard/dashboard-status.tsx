import { ChartNoAxesCombined } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BOARD_COLUMNS } from "@/features/incidents/incidents.config";
import type { DashboardData } from "./dashboard.types";

// Biểu diễn phân bố trạng thái trên toàn bộ phiếu có quyền xem, không phụ thuộc trang Kanban.
export function DashboardStatus({ data }: { data: DashboardData }) {
  return <Card className="min-w-0 rounded-2xl shadow-xs">
    <CardHeader><CardTitle className="flex items-center gap-2"><ChartNoAxesCombined size={18} className="text-primary" />Tình hình sự cố</CardTitle>
      <CardDescription>{data.total} phiếu trong phạm vi của bạn</CardDescription></CardHeader>
    <CardContent className="space-y-5">
      {BOARD_COLUMNS.map((group) => {
        const count = group.statuses.reduce((sum, status) => sum + (data.statuses[status] ?? 0), 0);
        return <div key={group.name} className="space-y-2">
          <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${group.color}`} />{group.name}</span><strong>{count}</strong></div>
          <Progress value={data.total ? count * 100 / data.total : 0} aria-label={`${group.name}: ${count} trên ${data.total} phiếu`} className="h-2" />
        </div>;
      })}
      <p className="border-t pt-3 text-xs leading-5 text-muted-foreground">Nhóm đã kết thúc gồm phiếu đã đóng, từ chối và hủy.</p>
    </CardContent>
  </Card>;
}
