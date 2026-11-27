import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

// Hiển thị phần tiêu đề chuẩn toàn chiều rộng cho các trang quản lý trong Dashboard
export function DashboardPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-5 py-4 shadow-xs">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--primary)]">
          {eyebrow}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
          {title}
        </h1>
        <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">
          {description}
        </p>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

// Hiển thị thẻ chỉ số tóm tắt gọn gàng dùng chung trên các trang Dashboard
export function DashboardStatCard({
  label,
  value,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  tone?: "primary" | "emerald" | "sky" | "amber";
}) {
  const toneClass =
    tone === "emerald"
      ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
      : tone === "sky"
        ? "bg-sky-500/12 text-sky-600 dark:text-sky-400"
        : tone === "amber"
          ? "bg-amber-500/12 text-amber-600 dark:text-amber-400"
          : "bg-[var(--accent)] text-[var(--primary)]";

  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xs">
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${toneClass}`}
      >
        <Icon size={18} />
      </span>
      <div>
        <p className="text-xs text-[var(--muted-foreground)]">{label}</p>
        <p className="text-xl font-bold text-[var(--foreground)]">{value}</p>
      </div>
    </div>
  );
}
