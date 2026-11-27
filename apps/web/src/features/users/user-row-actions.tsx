"use client";
import { Copy, LockKeyhole, MoreHorizontal, UnlockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import type { SessionUser } from "@/features/auth/session";

// Sao chép mã tài khoản và báo lỗi khi trình duyệt không cho truy cập clipboard.
async function copyUserId(id: string) {
  try { await navigator.clipboard.writeText(id); toast.success("Đã sao chép mã tài khoản."); }
  catch { toast.error("Không sao chép được mã tài khoản. Vui lòng thử lại."); }
}

// Hiển thị menu dấu ba chấm, bảo vệ tài khoản hiện tại và giữ dialog xác nhận khóa.
export function UserRowActions({ user, currentUserId, busy, onSelect }: {
  user: SessionUser; currentUserId: string; busy: boolean; onSelect: (user: SessionUser) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" disabled={busy} aria-label={`Thao tác ${user.email}`}><MoreHorizontal size={17} /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuLabel>Thao tác tài khoản</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => void copyUserId(user.id)}><Copy size={14} />Sao chép mã tài khoản</DropdownMenuItem>
        <DropdownMenuSeparator />
        {user.id === currentUserId ? <DropdownMenuItem disabled>Tài khoản của bạn</DropdownMenuItem>
          : <DropdownMenuItem variant={user.isActive ? "destructive" : "default"} disabled={busy} onSelect={() => onSelect(user)}>
              {user.isActive ? <LockKeyhole size={14} /> : <UnlockKeyhole size={14} />}{user.isActive ? "Khóa tài khoản" : "Mở khóa tài khoản"}
            </DropdownMenuItem>}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
