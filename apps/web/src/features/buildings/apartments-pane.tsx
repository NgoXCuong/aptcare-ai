"use client";

import { useState } from "react";
import {
  Building2,
  DoorOpen,
  Edit3,
  LoaderCircle,
  MapPin,
  Plus,
  Power,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ApartmentItem, BuildingItem } from "./buildings.types";

// Hiển thị bảng điều khiển chi tiết tòa nhà và danh sách căn hộ bên phải
export function ApartmentsPane({
  building,
  apartments,
  loading,
  isAdmin,
  busy,
  onCreateApartment,
  onEditApartment,
  onToggleApartment,
  onEditBuilding,
  onToggleBuilding,
}: {
  building: BuildingItem | null;
  apartments: ApartmentItem[];
  loading: boolean;
  isAdmin: boolean;
  busy: boolean;
  onCreateApartment: () => void;
  onEditApartment: (apt: ApartmentItem) => void;
  onToggleApartment: (apt: ApartmentItem) => void;
  onEditBuilding: (b: BuildingItem) => void;
  onToggleBuilding: (b: BuildingItem) => void;
}) {
  const [query, setQuery] = useState("");

  if (!building) {
    return (
      <Card className="flex min-h-[420px] items-center justify-center rounded-2xl border-dashed border-[var(--border)] shadow-none">
        <div className="max-w-xs text-center">
          <Building2 size={32} className="mx-auto text-[var(--muted-foreground)]" />
          <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">
            Chưa chọn tòa nhà
          </p>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Chọn một tòa nhà ở danh sách bên trái hoặc tạo tòa nhà mới để quản lý căn hộ.
          </p>
        </div>
      </Card>
    );
  }

  const normalized = query.trim().toLowerCase();
  const filtered = apartments.filter(
    (apt) =>
      !normalized ||
      apt.code.toLowerCase().includes(normalized) ||
      apt.floorLabel.toLowerCase().includes(normalized),
  );

  return (
    <Card className="rounded-2xl border-[var(--border)] shadow-xs">
      <CardHeader className="border-b border-[var(--border)]/70 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="font-mono text-xs font-bold">
                {building.code}
              </Badge>
              <CardTitle className="text-lg">{building.name}</CardTitle>
              <Badge
                variant="outline"
                className={building.isActive ? "crm-status-active" : "crm-status-locked"}
              >
                {building.isActive ? "Đang hoạt động" : "Tạm ngưng"}
              </Badge>
            </div>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
              <MapPin size={13} />
              {building.address || "Chưa cập nhật địa chỉ tòa nhà"}
            </p>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => onEditBuilding(building)}
              >
                <Edit3 size={14} /> Sửa tòa
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => onToggleBuilding(building)}
              >
                <Power size={14} />
                {building.isActive ? "Tạm ngưng" : "Kích hoạt"}
              </Button>
              <Button size="sm" disabled={busy} onClick={onCreateApartment}>
                <Plus size={15} /> Thêm căn hộ
              </Button>
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-xs">
            <Search
              size={14}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--muted-foreground)]"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm mã căn hộ hoặc tầng…"
              className="h-9 pl-8 text-xs"
            />
          </div>
          <span className="text-xs font-medium text-[var(--muted-foreground)]">
            Hiển thị {filtered.length} / {apartments.length} căn hộ
          </span>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        {loading ? (
          <div role="status" className="flex items-center justify-center gap-2 py-14 text-sm text-[var(--muted-foreground)]">
            <LoaderCircle size={18} className="animate-spin text-[var(--primary)]" />
            Đang tải danh sách căn hộ…
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] py-12 text-center">
            <DoorOpen size={28} className="text-[var(--muted-foreground)]" />
            <p className="mt-2.5 text-sm font-semibold text-[var(--foreground)]">
              {apartments.length === 0
                ? "Tòa nhà này chưa có căn hộ nào"
                : "Không tìm thấy căn hộ khớp bộ lọc"}
            </p>
            {isAdmin && apartments.length === 0 && (
              <Button size="sm" className="mt-3" onClick={onCreateApartment}>
                <Plus size={15} /> Thêm căn hộ đầu tiên
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            {filtered.map((apt) => (
              <div
                key={apt.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--app-bg)]/60 p-3.5 transition-colors hover:border-[var(--primary)]/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-sm font-bold text-[var(--foreground)]">
                      {apt.code}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                      {apt.floorLabel}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-[11px] ${
                      apt.isActive ? "crm-status-active" : "crm-status-locked"
                    }`}
                  >
                    {apt.isActive ? "Hoạt động" : "Đã ẩn"}
                  </Badge>
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-1.5 border-t border-[var(--border)]/70 pt-2.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 flex-1 text-xs"
                      disabled={busy}
                      onClick={() => onEditApartment(apt)}
                    >
                      <Edit3 size={13} /> Sửa tầng
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 flex-1 text-xs"
                      disabled={busy}
                      onClick={() => onToggleApartment(apt)}
                    >
                      <Power size={13} /> {apt.isActive ? "Ẩn" : "Mở lại"}
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
