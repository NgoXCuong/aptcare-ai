"use client";

import type { FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface IncidentCategoryItem {
  code: string;
  name: string;
  description: string | null;
  isActive: boolean;
}

// Hiển thị hộp thoại tạo mới hoặc cập nhật danh mục sự cố
export function CategoryFormDialog({
  open,
  editing,
  busy,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  editing: IncidentCategoryItem | null;
  busy: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent showCloseButton={!busy}>
        <DialogHeader>
          <DialogTitle>
            {editing ? `Sửa danh mục ${editing.code}` : "Thêm danh mục sự cố"}
          </DialogTitle>
          <DialogDescription>
            {editing
              ? "Cập nhật tên hiển thị hoặc mô tả nhãn cho danh mục sự cố."
              : "Mã danh mục ổn định (chữ in hoa, số, dấu _) dùng chung cho phiếu sự cố và mô hình ML."}
          </DialogDescription>
        </DialogHeader>
        <form
          key={editing?.code ?? "new-category"}
          onSubmit={onSubmit}
          className="auth-form auth-form-compact"
          aria-busy={busy}
        >
          {!editing && (
            <div className="form-field">
              <Label htmlFor="category-code">Mã danh mục (ML label)</Label>
              <Input
                id="category-code"
                name="code"
                required
                minLength={2}
                maxLength={30}
                disabled={busy}
                placeholder="Ví dụ: WATER, ELECTRIC, ELEVATOR"
              />
            </div>
          )}
          <div className="form-field">
            <Label htmlFor="category-name">Tên nhóm sự cố</Label>
            <Input
              id="category-name"
              name="name"
              required
              maxLength={100}
              disabled={busy}
              defaultValue={editing?.name ?? ""}
              placeholder="Ví dụ: Cấp thoát nước"
            />
          </div>
          <div className="form-field">
            <Label htmlFor="category-desc">Mô tả hướng dẫn gán nhãn (tùy chọn)</Label>
            <Input
              id="category-desc"
              name="description"
              maxLength={500}
              disabled={busy}
              defaultValue={editing?.description ?? ""}
              placeholder="Ví dụ: Rò rỉ ống nước, nghẹt cống, mất nước nóng lạnh…"
            />
          </div>
          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={busy}>
              {busy && <LoaderCircle size={15} className="animate-spin" />}
              {busy ? "Đang lưu…" : editing ? "Lưu thay đổi" : "Tạo danh mục"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
