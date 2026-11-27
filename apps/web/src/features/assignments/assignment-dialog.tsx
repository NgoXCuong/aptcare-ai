"use client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { IncidentTextField } from "@/features/incidents/incident-fields";
import type { IncidentDetail } from "@/features/incidents/incidents.types";
import { CandidatePicker } from "./candidate-picker";
import { useAssignmentMutation } from "./use-assignment-mutation";
import { WORK_LABELS, type AssignmentState } from "./assignments.types";

interface Props {
  item: IncidentDetail;
  assignment: AssignmentState;
  operation: string;
  close: () => void;
  reload: () => Promise<void>;
}

// Hiển thị trường hoàn tất có nguyên nhân và kết quả để cư dân kiểm tra trước khi xác nhận.
function CompletionFields({ disabled }: { disabled: boolean }) {
  return (
    <>
      <IncidentTextField
        multiline
        label="Nguyên nhân sự cố"
        id="workRootCause"
        name="rootCause"
        required
        minLength={3}
        maxLength={2000}
        disabled={disabled}
      />
      <IncidentTextField
        multiline
        label="Kết quả và biện pháp xử lý"
        id="workSummary"
        name="summary"
        required
        minLength={10}
        maxLength={5000}
        disabled={disabled}
      />
    </>
  );
}

// Hiển thị nội dung theo thao tác, ghi chú và kết quả đều được chia sẻ với cư dân.
function OperationFields({ props, busy }: { props: Props; busy: boolean }) {
  const required = ["ASSIGN", "WAIT", "RESUME", "NOTE"].includes(props.operation);
  return (
    <>
      <p className="text-sm text-muted-foreground">
        Phiếu #{props.item.ticketNo}. Nội dung cập nhật được hiển thị cho người có quyền xem phiếu.
      </p>
      {props.operation === "ASSIGN" && (
        <CandidatePicker id={props.item.id} currentId={props.assignment.current?.technicianId} disabled={busy} />
      )}
      {props.operation === "COMPLETE" && <CompletionFields disabled={busy} />}
      <IncidentTextField
        multiline
        label={required ? "Nội dung / lý do (bắt buộc)" : "Ghi chú (không bắt buộc)"}
        id="assignmentReason"
        name="reason"
        required={required}
        minLength={3}
        maxLength={1000}
        disabled={busy}
      />
    </>
  );
}

// Yêu cầu xác nhận phân công/tiến độ và khóa form khi mutation đang chạy.
export function AssignmentDialog(props: Props) {
  const state = useAssignmentMutation(props.item, props.assignment, props.operation, props.close, props.reload);
  const title = props.operation === "ASSIGN" ? "Phân công kỹ thuật viên" : WORK_LABELS[props.operation];
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !state.busy) props.close();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Mỗi thao tác kiểm tra lại quyền, lượt phân công và phiên bản phiếu.</DialogDescription>
        </DialogHeader>
        <form onSubmit={state.submit} className="space-y-4" aria-busy={state.busy}>
          <OperationFields props={props} busy={state.busy} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={state.busy} onClick={props.close}>
              Quay lại
            </Button>
            <Button type="submit" disabled={state.busy}>
              {state.busy ? "Đang lưu…" : "Xác nhận thao tác"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
