"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  LockKeyhole,
  MailCheck,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { roleLabels, type SessionUser } from "./session";

const ROLE_DESCRIPTIONS = {
  ADMIN:
    "Quản trị tài khoản, cư trú và cấu hình; tiếp nhận, phân công và theo dõi sự cố toàn hệ thống.",
  TECHNICIAN:
    "Không gian làm việc theo dõi công việc xử lý sự cố và cập nhật tiến độ hiện trường.",
  RESIDENT:
    "Quản lý thông tin tài khoản, liên kết căn hộ và theo dõi yêu cầu cư trú của bạn.",
};

const ROADMAP = [
  { title: "Xác thực, phân quyền & tiếp nhận cư dân", done: true, stage: "Giai đoạn 1" },
  { title: "Quản lý tòa nhà, căn hộ & tiếp nhận sự cố", done: true, stage: "Giai đoạn 2" },
  { title: "Điều phối kỹ thuật viên, SLA & ghi nhận chi phí", done: false, stage: "Giai đoạn 3" },
  { title: "Phân loại ML tiếng Việt & Trợ lý RAG có nguồn", done: false, stage: "Giai đoạn 4–5" },
];

// Hiển thị banner chào mừng kèm nút thao tác nhanh theo vai trò trên Dashboard
export function DashboardWelcomeBanner({ user }: { user: SessionUser }) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[#1d4ed8] via-[#2563eb] to-[#0284c7] p-6 text-white shadow-lg shadow-blue-900/15 sm:p-8">
      <div className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-white/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-sky-300/20 blur-3xl" />

      <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              Đang hoạt động
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-blue-50">
              {roleLabels[user.role]}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Không gian {roleLabels[user.role].toLowerCase()}
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-blue-100 sm:text-base">
            Xin chào <strong className="text-white">{user.fullName}</strong> —{" "}
            {ROLE_DESCRIPTIONS[user.role]}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {user.role === "ADMIN" && (
            <Button
              asChild
              className="h-10 rounded-xl bg-white px-4 text-sm font-semibold text-[#1d4ed8] hover:bg-blue-50"
            >
              <Link href="/dashboard/users">
                <Users size={16} />
                Quản lý tài khoản
              </Link>
            </Button>
          )}
          {user.role === "ADMIN" ? (
            <Button
              asChild
              variant="outline"
              className="h-10 rounded-xl border-white/40 bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20 hover:text-white"
            >
              <Link href="/dashboard/onboarding">
                <UserCheck size={16} />
                Tiếp nhận cư dân
              </Link>
            </Button>
          ) : (
            <Button
              asChild
              className="h-10 rounded-xl bg-white px-4 text-sm font-semibold text-[#1d4ed8] hover:bg-blue-50"
            >
              <a href="#account-security">
                <LockKeyhole size={15} />
                Bảo mật tài khoản
                <ArrowRight size={15} />
              </a>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

// Hiển thị 4 thẻ tóm tắt trạng thái tài khoản, email, tòa nhà và bảo mật phiên
export function DashboardSummaryCards({
  user,
  buildingScope,
}: {
  user: SessionUser;
  buildingScope: string;
}) {
  return (
    <section
      aria-label="Tóm tắt tài khoản"
      className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
    >
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--muted-foreground)]">Vai trò hệ thống</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--primary)]">
            <ShieldCheck size={16} />
          </span>
        </div>
        <p className="mt-2 text-base font-bold text-[var(--foreground)]">{roleLabels[user.role]}</p>
        <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">Xác thực quyền trực tiếp ở server</p>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--muted-foreground)]">Xác minh email</span>
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-xl ${
              user.emailVerifiedAt
                ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                : "bg-amber-500/12 text-amber-600 dark:text-amber-400"
            }`}
          >
            <MailCheck size={16} />
          </span>
        </div>
        <p className="mt-2 text-base font-bold text-[var(--foreground)]">
          {user.emailVerifiedAt ? "Đã xác minh" : "Chưa xác minh"}
        </p>
        <p className="mt-0.5 truncate text-xs text-[var(--muted-foreground)]">{user.email}</p>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--muted-foreground)]">Phạm vi truy cập</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:text-sky-400">
            <Building2 size={16} />
          </span>
        </div>
        <p className="mt-2 text-base font-bold text-[var(--foreground)]">{buildingScope}</p>
        <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">Giới hạn theo tòa nhà &amp; căn hộ</p>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--muted-foreground)]">Phiên đăng nhập</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
            <LockKeyhole size={16} />
          </span>
        </div>
        <p className="mt-2 text-base font-bold text-[var(--foreground)]">Cookie HttpOnly</p>
        <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">Thời hạn 30 phút · Chống CSRF</p>
      </div>
    </section>
  );
}

// Hiển thị thẻ tiến độ triển khai các giai đoạn nghiệp vụ của AptCare AI
export function DashboardRoadmapCard() {
  return (
    <Card className="rounded-3xl border-[var(--border)] shadow-xs">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--primary)]">
            <Sparkles size={17} />
          </span>
          <div>
            <CardTitle className="text-base">Tiến độ tính năng vận hành</CardTitle>
            <CardDescription className="text-xs">
              Các module nghiệp vụ đang được mở rộng theo kế hoạch.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2.5">
          {ROADMAP.map((item) => (
            <li
              key={item.title}
              className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--app-bg)]/60 p-3 text-xs"
            >
              {item.done ? (
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Clock size={16} className="mt-0.5 shrink-0 text-[var(--muted-foreground)]" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[var(--foreground)]">{item.title}</p>
                <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                  {item.stage} · {item.done ? "Đã hoàn tất" : "Sắp triển khai"}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
