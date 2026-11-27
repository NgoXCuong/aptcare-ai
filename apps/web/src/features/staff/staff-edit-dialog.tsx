"use client";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { IncidentSelectField } from "@/features/incidents/incident-fields";
import { authErrorMessage } from "@/features/auth/auth-error";
import type { CategoryOption } from "@/features/incidents/incidents.types";
import type { StaffItem } from "./staff.types";

interface Props {
  item: StaffItem;
  categories: CategoryOption[];
  self: boolean;
  close: () => void;
  reload: () => Promise<void>;
}

// Gửi hồ sơ có version và chỉ đưa trường sẵn sàng khi kỹ thuật viên tự chỉnh sửa.
async function saveStaff(props: Props, data: FormData) {
  const payload = {
    version: props.item.version,
    isAvailable: data.get("available") === "true",
    ...(!props.self ? { specialtyCategoryCode: data.get("specialty") === "none" ? null : data.get("specialty") } : {}),
  };
  await api(`/staff/${props.item.id}`, { method: "PATCH", body: JSON.stringify(payload) });
  toast.success("Đã cập nhật kỹ thuật viên.");
  props.close();
  await props.reload();
}

// Tách xử lý mutation khỏi bố cục dialog để giữ component ngắn và rõ trách nhiệm.
function useStaffEdit(props: Props) {
  const [busy, setBusy] = useState(false);
  // Lưu hồ sơ rồi làm mới danh sách, không suy ra quyền chỉ từ trạng thái của nút.
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    setBusy(true);
    try {
      await saveStaff(props, data);
    } catch (err) {
      toast.error(authErrorMessage(err, "Chưa thể cập nhật hồ sơ. Hãy đóng và tải lại nếu hồ sơ vừa thay đổi."));
    } finally {
      setBusy(false);
    }
  }
  return { busy, submit };
}

// Chuẩn bị các chuyên môn hoạt động và lựa chọn xóa chuyên môn.
function specialtyOptions(categories: CategoryOption[], item: StaffItem): [string, string][] {
  const result: [string, string][] = [
    ["none", "Chưa đặt chuyên môn"],
    ...categories.filter((item) => item.isActive).map((item): [string, string] => [item.code, item.name]),
  ];
  if (item.specialtyCategoryCode && !result.some(([code]) => code === item.specialtyCategoryCode)) result.push([item.specialtyCategoryCode, `${item.specialty || item.specialtyCategoryCode} (đã ẩn)`]);
  return result;
}

// Hiển thị các trường được phép sửa trong hồ sơ kỹ thuật viên.
function StaffEditForm({
  props,
  busy,
  submit,
}: {
  props: Props;
  busy: boolean;
  submit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const options = specialtyOptions(props.categories, props.item);
  const specialty = options.some(([key]) => key === props.item.specialtyCategoryCode)
    ? props.item.specialtyCategoryCode!
    : "none";
  return (
    <form onSubmit={submit} className="space-y-4">
      {!props.self && (
        <IncidentSelectField
          label="Chuyên môn chính"
          name="specialty"
          defaultValue={specialty}
          options={options}
          disabled={busy}
        />
      )}
      <IncidentSelectField
        label="Trạng thái nhận việc"
        name="available"
        defaultValue={String(props.item.isAvailable)}
        options={[
          ["true", "Sẵn sàng nhận việc"],
          ["false", "Tạm ngừng nhận việc mới"],
        ]}
        disabled={busy}
      />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" disabled={busy} onClick={props.close}>
          Quay lại
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? "Đang lưu…" : "Lưu hồ sơ"}
        </Button>
      </div>
    </form>
  );
}

// Hiển thị form chuyên môn/sẵn sàng có xác nhận; lỗi giữ dữ liệu để người dùng kiểm tra lại.
export function StaffEditDialog(props: Props) {
  const { busy, submit } = useStaffEdit(props);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) props.close();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{props.item.fullName}</DialogTitle>
          <DialogDescription>
            Sẵn sàng nhận việc mới không làm hủy hoặc kết thúc các việc đang phụ trách.
          </DialogDescription>
        </DialogHeader>
        <StaffEditForm props={props} busy={busy} submit={submit} />
      </DialogContent>
    </Dialog>
  );
}
