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
import type { ApartmentItem, BuildingItem } from "./buildings.types";

// Hiển thị hộp thoại thêm mới hoặc chỉnh sửa thông tin tòa nhà
export function BuildingFormDialog({
  open,
  editing,
  busy,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  editing: BuildingItem | null;
  busy: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent showCloseButton={!busy}>
        <DialogHeader>
          <DialogTitle>
            {editing ? `Cập nhật tòa nhà ${editing.code}` : "Thêm tòa nhà mới"}
          </DialogTitle>
          <DialogDescription>
            {editing
              ? "Chỉnh sửa tên hiển thị hoặc địa chỉ của tòa nhà."
              : "Mã tòa nhà viết in hoa, ngắn gọn để cư dân và nhân sự dễ tra cứu."}
          </DialogDescription>
        </DialogHeader>
        <form
          key={editing?.id ?? "new-building"}
          onSubmit={onSubmit}
          className="auth-form auth-form-compact"
          aria-busy={busy}
        >
          {!editing && (
            <div className="form-field">
              <Label htmlFor="building-code">Mã tòa nhà</Label>
              <Input
                id="building-code"
                name="code"
                required
                maxLength={20}
                disabled={busy}
                placeholder="Ví dụ: A, B1, TOWER_A"
              />
            </div>
          )}
          <div className="form-field">
            <Label htmlFor="building-name">Tên tòa nhà</Label>
            <Input
              id="building-name"
              name="name"
              required
              maxLength={150}
              disabled={busy}
              defaultValue={editing?.name ?? ""}
              placeholder="Ví dụ: Tòa A - Khu Đông"
            />
          </div>
          <div className="form-field">
            <Label htmlFor="building-address">Địa chỉ (tùy chọn)</Label>
            <Input
              id="building-address"
              name="address"
              maxLength={300}
              disabled={busy}
              defaultValue={editing?.address ?? ""}
              placeholder="Ví dụ: Số 12 Nguyễn Trãi, Thanh Xuân"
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
              {busy ? "Đang lưu…" : editing ? "Lưu thay đổi" : "Tạo tòa nhà"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Hiển thị hộp thoại thêm mới hoặc sửa nhãn tầng cho căn hộ
export function ApartmentFormDialog({
  open,
  building,
  editing,
  busy,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  building: BuildingItem | null;
  editing: ApartmentItem | null;
  busy: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent showCloseButton={!busy}>
        <DialogHeader>
          <DialogTitle>
            {editing ? `Sửa căn hộ ${editing.code}` : "Thêm căn hộ mới"}
          </DialogTitle>
          <DialogDescription>
            {building
              ? `Thuộc tòa ${building.code} · ${building.name}`
              : "Chọn tòa nhà để quản lý căn hộ."}
          </DialogDescription>
        </DialogHeader>
        <form
          key={editing?.id ?? "new-apartment"}
          onSubmit={onSubmit}
          className="auth-form auth-form-compact"
          aria-busy={busy}
        >
          {!editing && (
            <div className="form-field">
              <Label htmlFor="apartment-code">Mã căn hộ</Label>
              <Input
                id="apartment-code"
                name="code"
                required
                maxLength={20}
                disabled={busy}
                placeholder="Ví dụ: A-1201"
              />
            </div>
          )}
          <div className="form-field">
            <Label htmlFor="apartment-floor">Nhãn tầng</Label>
            <Input
              id="apartment-floor"
              name="floorLabel"
              required
              maxLength={20}
              disabled={busy}
              defaultValue={editing?.floorLabel ?? ""}
              placeholder="Ví dụ: Tầng 12"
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
              {busy ? "Đang lưu…" : editing ? "Lưu thay đổi" : "Tạo căn hộ"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
