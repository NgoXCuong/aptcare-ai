"use client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { IncidentSelectField, IncidentTextField } from "./incident-fields";
import { useIncidentAction } from "./use-incident-action";
import { ACTION_LABELS, PRIORITY_LABELS } from "./incidents.config";
import type { CategoryOption, IncidentDetail } from "./incidents.types";
interface Props {
  item: IncidentDetail;
  action: string;
  categories: CategoryOption[];
  onClose: () => void;
  onChanged: () => Promise<void>;
}
interface TriageProps {
  item: IncidentDetail;
  categories: CategoryOption[];
  busy: boolean;
}

// Hiển thị danh mục thật và các mức ưu tiên do backend hỗ trợ.
function TriageFields({ item, categories, busy }: TriageProps) {
  const active = categories.filter((value) => value.isActive);
  const current = active.some((value) => value.code === item.categoryCode) ? item.categoryCode! : undefined;
  return (
    <>
      <IncidentSelectField
        name="categoryCode"
        label="Danh mục xác nhận"
        defaultValue={current}
        disabled={busy}
        placeholder="Chọn danh mục"
        options={active.map((value) => [value.code, value.name])}
      />
      <IncidentSelectField
        name="priority"
        label="Mức ưu tiên xác nhận"
        defaultValue={item.priority}
        disabled={busy}
        options={Object.entries(PRIORITY_LABELS)}
      />
    </>
  );
}

// Hiển thị nội dung form xác nhận, giữ hook và dữ liệu mutation bên ngoài JSX.
function ActionForm({ props, state }: { props: Props; state: ReturnType<typeof useIncidentAction> }) {
  const required = !["RECEIVED", "CLOSED"].includes(props.action);
  return (
    <form onSubmit={state.submit} className="space-y-4" aria-busy={state.busy}>
      {props.action === "TRIAGE" && <TriageFields item={props.item} categories={props.categories} busy={state.busy} />}
      <IncidentTextField
        multiline
        label={`Lý do / ghi chú ${required ? "(bắt buộc)" : "(không bắt buộc)"}`}
        id="incidentReason"
        name="reason"
        required={required}
        minLength={required ? 3 : undefined}
        maxLength={1000}
        disabled={state.busy}
      />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" disabled={state.busy} onClick={props.onClose}>
          Quay lại
        </Button>
        <Button type="submit" disabled={state.busy}>
          {state.busy ? "Đang lưu…" : "Xác nhận"}
        </Button>
      </div>
    </form>
  );
}

// Xin xác nhận thao tác có lý do công khai và không đóng dialog trong lúc gửi.
export function IncidentActionDialog(props: Props) {
  const state = useIncidentAction(props.item, props.action, props.onChanged, props.onClose);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !state.busy) props.onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{ACTION_LABELS[props.action]}</DialogTitle>
          <DialogDescription>
            Phiếu #{props.item.ticketNo} · {props.item.title}. Lý do được hiển thị trong lịch sử cho người được xem
            phiếu.
          </DialogDescription>
        </DialogHeader>
        <ActionForm props={props} state={state} />
      </DialogContent>
    </Dialog>
  );
}
