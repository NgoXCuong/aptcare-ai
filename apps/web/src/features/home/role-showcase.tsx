"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

import { ROLES, type RoleItem } from "./role-showcase.data";

// Hiển thị nội dung và quyền của vai trò đang chọn.
function RoleDetails({ role }: { role: RoleItem }) {
  const Icon = role.icon;
  return (
    <div className="rounded-3xl border bg-card p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-primary"><Icon size={22} /></span>
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">Không gian làm việc · {role.label}</span>
          <h3 className="text-xl font-bold sm:text-2xl">{role.headline}</h3>
        </div>
      </div>
      <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">{role.summary}</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {role.highlights.map((point) => (
          <li key={point} className="flex items-start gap-2.5 rounded-xl border bg-[var(--app-bg)]/70 p-3.5 text-sm">
            <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-primary" /><span>{point}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <Button asChild size="lg" className="rounded-xl px-5"><Link href={role.ctaHref}>{role.ctaLabel}<ArrowRight size={16} /></Link></Button>
      </div>
    </div>
  );
}

// Chọn một trong ba không gian làm việc trên trang chủ.
export function RoleShowcase() {
  const [activeId, setActiveId] = useState(ROLES[0].id);
  const role = ROLES.find((item) => item.id === activeId) ?? ROLES[0];
  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0" aria-label="Vai trò trong hệ thống">
        {ROLES.map((item) => {
          const Icon = item.icon;
          return (
            <Button key={item.id} variant={item.id === activeId ? "default" : "outline"} aria-pressed={item.id === activeId}
              onClick={() => setActiveId(item.id)} className="h-auto shrink-0 justify-start gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold">
              <Icon size={18} className="shrink-0" /><span>{item.label}</span>
            </Button>
          );
        })}
      </div>
      <RoleDetails role={role} />
    </div>
  );
}
