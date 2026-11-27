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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PasswordInput } from "@/features/auth/password-input";
import { roleLabels, type Role, type SessionUser } from "@/features/auth/session";

export type BuildingOption = { id: string; code: string; name: string };

// Hiển thị hộp thoại tạo tài khoản người dùng mới cho quản trị viên
export function CreateUserDialog({
  open,
  busy,
  role,
  buildings,
  onOpenChange,
  onRoleChange,
  onSubmit,
}: {
  open: boolean;
  busy: boolean;
  role: Role;
  buildings: BuildingOption[];
  onOpenChange: (open: boolean) => void;
  onRoleChange: (role: Role) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const staff = role === "TECHNICIAN";

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent className="user-form-dialog" showCloseButton={!busy}>
        <DialogHeader>
          <DialogTitle>Tạo tài khoản</DialogTitle>
          <DialogDescription>
            Cấp thông tin đăng nhập và chọn vai trò phù hợp.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="user-create-form" aria-busy={busy}>
          <div className="form-field">
            <Label htmlFor="create-full-name">Họ tên</Label>
            <Input
              id="create-full-name"
              name="fullName"
              required
              maxLength={150}
              disabled={busy}
              placeholder="Nhập họ và tên"
            />
          </div>
          <div className="form-field">
            <Label htmlFor="create-email">Email</Label>
            <Input
              id="create-email"
              name="email"
              type="email"
              autoComplete="off"
              required
              maxLength={255}
              disabled={busy}
              placeholder="ten@example.com"
            />
          </div>
          <div className="form-field">
            <Label htmlFor="create-password">Mật khẩu ban đầu (12–128 ký tự)</Label>
            <PasswordInput
              id="create-password"
              name="password"
              autoComplete="new-password"
              required
              minLength={12}
              maxLength={128}
              disabled={busy}
            />
          </div>
          <div className="form-field">
            <Label htmlFor="create-phone">Số điện thoại (không bắt buộc)</Label>
            <Input
              id="create-phone"
              name="phone"
              type="tel"
              maxLength={30}
              disabled={busy}
            />
          </div>
          <div className="form-field">
            <Label htmlFor="create-role">Vai trò</Label>
            <Select
              name="role"
              value={role}
              onValueChange={(value) => onRoleChange(value as Role)}
              disabled={busy}
            >
              <SelectTrigger id="create-role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(roleLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {staff && (
            <div className="form-field">
              <Label htmlFor="create-building">Tòa phụ trách</Label>
              <Select
                name="buildingId"
                key={role}
                required
                disabled={busy || buildings.length === 0}
              >
                <SelectTrigger id="create-building">
                  <SelectValue placeholder="Chọn tòa nhà" />
                </SelectTrigger>
                <SelectContent>
                  {buildings.map((building) => (
                    <SelectItem key={building.id} value={building.id}>
                      {building.code} · {building.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {buildings.length === 0 && (
                <p className="field-help">
                  Chưa có tòa nhà hoạt động để cấp tài khoản nhân sự.
                </p>
              )}
            </div>
          )}

          <p className="field-help">
            {role === "RESIDENT"
              ? "Cư dân được liên kết căn hộ trong chức năng quản lý cư dân khi được triển khai."
              : staff
                ? "Nhân sự phải được phân công một tòa nhà đang hoạt động."
                : "Quản trị viên được phép quản lý tài khoản và phân quyền truy cập."}
          </p>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={busy || (staff && buildings.length === 0)}>
              {busy && <LoaderCircle size={16} className="animate-spin" />}
              {busy ? "Đang tạo…" : "Tạo tài khoản"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Hiển thị hộp thoại xác nhận khóa hoặc mở khóa tài khoản người dùng
export function UserStatusDialog({
  target,
  busy,
  onClose,
  onConfirm,
}: {
  target: SessionUser | null;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={target !== null} onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent showCloseButton={!busy}>
        <DialogHeader>
          <DialogTitle>
            {target?.isActive ? "Khóa tài khoản?" : "Mở khóa tài khoản?"}
          </DialogTitle>
          <DialogDescription>
            {target?.isActive
              ? "Tài khoản sẽ không thể đăng nhập và tất cả phiên hiện tại sẽ bị vô hiệu hóa."
              : "Tài khoản sẽ có thể đăng nhập lại. Các phiên cũ vẫn không còn hiệu lực."}
          </DialogDescription>
        </DialogHeader>
        <div className="confirm-account">
          <strong>{target?.fullName}</strong>
          <span>{target?.email}</span>
        </div>
        <DialogFooter>
          <Button variant="outline" disabled={busy} onClick={onClose}>
            Hủy
          </Button>
          <Button disabled={busy} onClick={onConfirm}>
            {busy && <LoaderCircle size={16} className="animate-spin" />}
            {busy
              ? "Đang xử lý…"
              : target?.isActive
                ? "Xác nhận khóa"
                : "Xác nhận mở khóa"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
