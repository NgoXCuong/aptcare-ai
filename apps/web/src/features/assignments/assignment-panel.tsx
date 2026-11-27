"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { incidentDate } from "@/features/incidents/incidents.config";
import type { IncidentDetail } from "@/features/incidents/incidents.types";
import { AssignmentDialog } from "./assignment-dialog";
import { WORK_LABELS, type AssignmentState } from "./assignments.types";

// Hiển thị lượt giao và nhận việc mới nhất, không lộ thông tin liên hệ riêng.
function AssignedPerson({ assignment }: { assignment: AssignmentState }) {
  return (
    <>
      {assignment.current ? (
        <div className="space-y-2 text-sm">
          <p className="font-semibold">{assignment.current.technicianName}</p>
          <p>Được giao lúc {incidentDate(assignment.current.assignedAt)}</p>
          <p className="text-muted-foreground">
            {assignment.current.acceptedAt
              ? `Đã nhận việc lúc ${incidentDate(assignment.current.acceptedAt)}`
              : "Chưa xác nhận nhận việc"}
          </p>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Chưa có lượt phân công hiện hành. Các lượt đã kết thúc được lưu trong lịch sử.
        </p>
      )}
    </>
  );
}

// Hiển thị đúng hành động phân công hoặc cập nhật hiện trường do API cung cấp.
function AssignmentButtons({
  assignment,
  categorized,
  setOperation,
}: {
  assignment: AssignmentState;
  categorized: boolean;
  setOperation: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {assignment.canAssign && (
        <Button disabled={!categorized} onClick={() => setOperation("ASSIGN")}>
          {assignment.current ? "Chuyển người phụ trách" : "Phân công kỹ thuật viên"}
        </Button>
      )}
      {assignment.actions.map((action) => (
        <Button key={action} variant={action === "ACCEPT" ? "default" : "outline"} onClick={() => setOperation(action)}>
          {WORK_LABELS[action]}
        </Button>
      ))}
    </div>
  );
}

// Hiển thị người chịu trách nhiệm và các thao tác do API cho phép, không suy từ role client.
export function AssignmentPanel({
  item,
  assignment,
  reload,
}: {
  item: IncidentDetail;
  assignment: AssignmentState;
  reload: () => Promise<void>;
}) {
  const [operation, setOperation] = useState<string | null>(null);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Phân công & xử lý</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <AssignedPerson assignment={assignment} />
        {assignment.canAssign && !item.categoryCode && (
          <p className="text-sm text-muted-foreground">Hãy xác nhận danh mục trước khi giao việc.</p>
        )}
        <AssignmentButtons assignment={assignment} categorized={!!item.categoryCode} setOperation={setOperation} />
        {operation && (
          <AssignmentDialog
            item={item}
            assignment={assignment}
            operation={operation}
            close={() => setOperation(null)}
            reload={reload}
          />
        )}
      </CardContent>
    </Card>
  );
}
