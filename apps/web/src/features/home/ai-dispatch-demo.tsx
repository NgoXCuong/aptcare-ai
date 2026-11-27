"use client";

import { useState } from "react";
import {
  Bot,
  CheckCircle2,
  Clock,
  FileText,
  Sparkles,
  UserCheck,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AI_DEMO_SCENARIOS, type DemoScenario } from "./home.data";

// Hiển thị thẻ kết quả phân loại sự cố bằng Machine Learning
function MlResultCard({ active }: { active: DemoScenario }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--primary)]">
            <Bot size={14} /> 1. Phân loại ML
          </span>
          <Badge
            variant={active.priority === "Khẩn cấp" ? "destructive" : "secondary"}
            className="text-[11px]"
          >
            Ưu tiên: {active.priority}
          </Badge>
        </div>
        <p className="mt-2.5 text-base font-bold text-[var(--foreground)]">
          {active.category}
        </p>
        <div className="mt-3 space-y-2">
          <div>
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[var(--foreground)]">{active.category}</span>
              <span className="font-semibold text-[var(--primary)]">{active.confidence}%</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--secondary)]">
              <div
                className="h-full rounded-full bg-[var(--primary)] transition-all duration-500"
                style={{ width: `${active.confidence}%` }}
              />
            </div>
          </div>
          <div className="flex justify-between text-xs text-[var(--muted-foreground)]">
            <span>{active.secondary.label}</span>
            <span>{active.secondary.score}%</span>
          </div>
        </div>
      </div>
      <p className="mt-3 border-t border-[var(--border)] pt-2.5 text-xs text-[var(--muted-foreground)]">
        {active.sla}
      </p>
    </div>
  );
}

// Hiển thị thẻ gợi ý điều phối kỹ thuật viên phù hợp
function DispatchCard({ active }: { active: DemoScenario }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
          <UserCheck size={14} /> 2. Gợi ý điều phối
        </span>
        <div className="mt-2.5 flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
            <Wrench size={16} />
          </span>
          <div>
            <p className="text-sm font-bold text-[var(--foreground)]">
              {active.technician.name}
            </p>
            <p className="text-xs text-[var(--muted-foreground)]">
              {active.technician.specialty}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[var(--muted-foreground)]">
          <strong className="text-[var(--foreground)]">Lý do gợi ý:</strong>{" "}
          {active.technician.reason}
        </p>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-2.5 text-xs">
        <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 size={13} /> {active.technician.load}
        </span>
      </div>
    </div>
  );
}

// Hiển thị thẻ gợi ý quy trình xử lý từ trợ lý RAG có nguồn trích dẫn
function RagCard({ active }: { active: DemoScenario }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
          <FileText size={14} /> 3. Trợ lý RAG có nguồn
        </span>
        <p className="mt-2.5 text-xs leading-relaxed text-[var(--foreground)]">
          {active.ragAnswer}
        </p>
      </div>
      <div className="mt-3 border-t border-[var(--border)] pt-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent-foreground)]">
          <FileText size={12} /> {active.ragSource}
        </span>
      </div>
    </div>
  );
}

// Hiển thị khu vực mô phỏng tương tác luồng phân loại ML và trợ lý RAG
export function AiDispatchDemo() {
  const [selectedId, setSelectedId] = useState<string>(AI_DEMO_SCENARIOS[0].id);
  const active =
    AI_DEMO_SCENARIOS.find((s) => s.id === selectedId) ?? AI_DEMO_SCENARIOS[0];

  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl shadow-slate-900/5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--primary)]">
            <Sparkles size={18} />
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--foreground)]">
              Mô phỏng luồng phân loại ML &amp; Trợ lý RAG
            </p>
            <p className="text-xs text-[var(--muted-foreground)]">
              Chọn một phản ánh mẫu để xem cách AptCare AI hỗ trợ Ban quản lý ra quyết định
            </p>
          </div>
        </div>
        <Badge variant="outline" className="text-xs">
          AI gợi ý · Người quản lý xác nhận
        </Badge>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Phản ánh mẫu">
        {AI_DEMO_SCENARIOS.map((item) => {
          const isSelected = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedId(item.id)}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                isSelected
                  ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm"
                  : "border-[var(--border)] bg-[var(--secondary)]/60 text-[var(--foreground)] hover:border-[var(--primary)]/50 hover:bg-[var(--accent)]"
              }`}
            >
              {item.chip}
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--app-bg)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-foreground)]">
          <span className="font-semibold text-[var(--foreground)]">
            Phản ánh từ cư dân · {active.apartment}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock size={13} /> Vừa tiếp nhận
          </span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[var(--foreground)]">
          &ldquo;{active.report}&rdquo;
        </p>
      </div>

      <div className="mt-4 grid gap-3.5 lg:grid-cols-3">
        <MlResultCard active={active} />
        <DispatchCard active={active} />
        <RagCard active={active} />
      </div>
    </div>
  );
}
