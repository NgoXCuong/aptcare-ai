"use client";

import { LoaderCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { BuildingItem } from "./buildings.types";

// Hiển thị danh sách tòa nhà bên trái để chọn xem chi tiết căn hộ
export function BuildingsListCard({
  buildings,
  selectedId,
  loading,
  onSelect,
}: {
  buildings: BuildingItem[];
  selectedId: string | null;
  loading: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <Card className="rounded-2xl border-[var(--border)] shadow-xs">
      <CardHeader className="border-b border-[var(--border)]/70 pb-3">
        <CardTitle className="flex items-center justify-between text-sm">
          <span>Danh sách tòa nhà</span>
          <Badge variant="secondary">{buildings.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-xs text-[var(--muted-foreground)]">
            <LoaderCircle size={16} className="animate-spin text-[var(--primary)]" />
            Đang tải…
          </div>
        ) : buildings.length === 0 ? (
          <p className="py-8 text-center text-xs text-[var(--muted-foreground)]">
            Chưa có tòa nhà nào.
          </p>
        ) : (
          <div className="space-y-1.5">
            {buildings.map((item) => {
              const active = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelect(item.id)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left transition-all ${
                    active
                      ? "border-[var(--primary)] bg-[var(--accent)] shadow-xs"
                      : "border-transparent hover:border-[var(--border)] hover:bg-[var(--secondary)]/60"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--primary)]">
                        {item.code}
                      </span>
                      <span className="truncate text-sm font-semibold text-[var(--foreground)]">
                        {item.name}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                      {item.apartmentCount} căn hộ
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`shrink-0 text-[10px] ${
                      item.isActive ? "crm-status-active" : "crm-status-locked"
                    }`}
                  >
                    {item.isActive ? "Hoạt động" : "Ngưng"}
                  </Badge>
                </button>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
