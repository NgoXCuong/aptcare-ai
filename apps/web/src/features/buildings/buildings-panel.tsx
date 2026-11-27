"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Building2, CheckCircle2, DoorOpen, Plus, RefreshCw } from "lucide-react";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import {
  DashboardPageHeader,
  DashboardStatCard,
} from "@/components/dashboard-header";
import { useSession } from "@/features/auth/session-gate";
import { authErrorMessage } from "@/features/auth/auth-error";
import type { ApartmentItem, BuildingItem } from "./buildings.types";
import { ApartmentFormDialog, BuildingFormDialog } from "./building-dialogs";
import { BuildingsListCard } from "./buildings-list-card";
import { ApartmentsPane } from "./apartments-pane";

// Hiển thị trang quản lý Tòa nhà & Căn hộ dạng Master-Detail toàn màn hình
export function BuildingsPanel() {
  const user = useSession();
  const isAdmin = user.role === "ADMIN";
  const [buildings, setBuildings] = useState<BuildingItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [apartments, setApartments] = useState<ApartmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [aptLoading, setAptLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [buildingDialog, setBuildingDialog] = useState<{ open: boolean; editing: BuildingItem | null }>({ open: false, editing: null });
  const [aptDialog, setAptDialog] = useState<{ open: boolean; editing: ApartmentItem | null }>({ open: false, editing: null });

  // Tải danh sách tòa nhà từ API v1 khi người dùng làm mới hoặc lưu thay đổi
  const loadBuildings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api<{ items: BuildingItem[] }>(`/buildings${isAdmin ? "?includeInactive=true" : ""}`);
      setBuildings(res.items);
      setSelectedId((prev) => (prev && res.items.some((b) => b.id === prev) ? prev : (res.items[0]?.id ?? null)));
    } catch (err) {
      toast.error(authErrorMessage(err, "Chưa tải được danh sách tòa nhà."));
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  // Tải danh sách căn hộ thuộc tòa nhà đang được chọn
  const loadApartments = useCallback(
    async (buildingId: string) => {
      setAptLoading(true);
      try {
        const res = await api<{ items: ApartmentItem[] }>(`/buildings/${buildingId}/apartments${isAdmin ? "?includeInactive=true" : ""}`);
        setApartments(res.items);
      } catch (err) {
        toast.error(authErrorMessage(err, "Chưa tải được danh sách căn hộ."));
      } finally {
        setAptLoading(false);
      }
    },
    [isAdmin],
  );

  useEffect(() => {
    let active = true;
    const qs = isAdmin ? "?includeInactive=true" : "";
    api<{ items: BuildingItem[] }>(`/buildings${qs}`)
      .then((res) => {
        if (!active) return;
        setBuildings(res.items);
        setSelectedId((prev) =>
          prev && res.items.some((b) => b.id === prev)
            ? prev
            : (res.items[0]?.id ?? null),
        );
      })
      .catch((err: unknown) => {
        if (active) toast.error(authErrorMessage(err, "Chưa tải được danh sách tòa nhà."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [isAdmin]);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    const qs = isAdmin ? "?includeInactive=true" : "";
    api<{ items: ApartmentItem[] }>(`/buildings/${selectedId}/apartments${qs}`)
      .then((res) => { if (active) setApartments(res.items); })
      .catch((err: unknown) => {
        if (active) toast.error(authErrorMessage(err, "Chưa tải được danh sách căn hộ."));
      })
      .finally(() => { if (active) setAptLoading(false); });
    return () => { active = false; };
  }, [selectedId, isAdmin]);

  const selectedBuilding = buildings.find((b) => b.id === selectedId) ?? null;

  // Chọn tòa nhà và bật trạng thái đang tải cho danh sách căn hộ
  function handleSelectBuilding(id: string) {
    if (id === selectedId) return;
    setAptLoading(true);
    setSelectedId(id);
  }

  // Tạo mới hoặc cập nhật thông tin tòa nhà
  async function handleSaveBuilding(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const editing = buildingDialog.editing;
    setBusy(true);
    try {
      const payload = {
        ...(!editing ? { code: String(data.get("code") ?? "").trim() } : {}),
        name: String(data.get("name") ?? "").trim(),
        address: String(data.get("address") ?? "").trim(),
      };
      const saved = await api<BuildingItem>(
        editing ? `/buildings/${editing.id}` : "/buildings",
        { method: editing ? "PATCH" : "POST", body: JSON.stringify(payload) },
      );
      toast.success(editing ? "Đã cập nhật tòa nhà." : "Đã tạo tòa nhà mới.");
      setBuildingDialog({ open: false, editing: null });
      await loadBuildings();
      setSelectedId(saved.id);
    } catch (err) {
      toast.error(authErrorMessage(err, "Không thể lưu thông tin tòa nhà."));
    } finally {
      setBusy(false);
    }
  }

  // Bật hoặc tạm ngưng trạng thái hoạt động của tòa nhà
  async function handleToggleBuilding(target: BuildingItem) {
    if (busy) return;
    setBusy(true);
    try {
      await api(`/buildings/${target.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !target.isActive }),
      });
      toast.success(target.isActive ? "Đã tạm ngưng tòa nhà." : "Đã kích hoạt lại tòa nhà.");
      await loadBuildings();
    } catch (err) {
      toast.error(authErrorMessage(err, "Chưa thể đổi trạng thái tòa nhà."));
    } finally {
      setBusy(false);
    }
  }

  // Tạo mới hoặc cập nhật nhãn tầng cho căn hộ
  async function handleSaveApartment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !selectedBuilding) return;
    const data = new FormData(event.currentTarget);
    const editing = aptDialog.editing;
    setBusy(true);
    try {
      const payload = {
        ...(!editing ? { code: String(data.get("code") ?? "").trim() } : {}),
        floorLabel: String(data.get("floorLabel") ?? "").trim(),
      };
      await api(
        editing
          ? `/buildings/${selectedBuilding.id}/apartments/${editing.id}`
          : `/buildings/${selectedBuilding.id}/apartments`,
        { method: editing ? "PATCH" : "POST", body: JSON.stringify(payload) },
      );
      toast.success(editing ? "Đã cập nhật căn hộ." : "Đã thêm căn hộ mới.");
      setAptDialog({ open: false, editing: null });
      await Promise.all([loadBuildings(), loadApartments(selectedBuilding.id)]);
    } catch (err) {
      toast.error(authErrorMessage(err, "Không thể lưu thông tin căn hộ."));
    } finally {
      setBusy(false);
    }
  }

  // Bật hoặc ẩn trạng thái hoạt động của một căn hộ
  async function handleToggleApartment(apt: ApartmentItem) {
    if (busy || !selectedBuilding) return;
    setBusy(true);
    try {
      await api(`/buildings/${selectedBuilding.id}/apartments/${apt.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !apt.isActive }),
      });
      toast.success(apt.isActive ? "Đã ẩn căn hộ." : "Đã mở lại căn hộ.");
      await loadApartments(selectedBuilding.id);
    } catch (err) {
      toast.error(authErrorMessage(err, "Chưa thể đổi trạng thái căn hộ."));
    } finally {
      setBusy(false);
    }
  }

  const activeBuildings = buildings.filter((b) => b.isActive).length;
  const totalApartments = buildings.reduce((sum, b) => sum + b.apartmentCount, 0);

  return (
    <div className="space-y-5">
      <DashboardPageHeader
        eyebrow="Dữ liệu chung cư"
        title="Quản lý Tòa nhà & Căn hộ"
        description="Cấu hình danh sách tòa nhà, tầng và căn hộ phục vụ phân công nhân sự và tiếp nhận sự cố."
        actions={
          <>
            <Button variant="outline" size="sm" disabled={loading || busy} onClick={() => void loadBuildings()}>
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Làm mới
            </Button>
            {isAdmin && (
              <Button size="sm" disabled={busy} onClick={() => setBuildingDialog({ open: true, editing: null })}>
                <Plus size={15} /> Thêm tòa nhà
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-3.5 sm:grid-cols-3">
        <DashboardStatCard label="Tổng số tòa nhà" value={buildings.length} icon={Building2} />
        <DashboardStatCard label="Đang hoạt động" value={activeBuildings} icon={CheckCircle2} tone="emerald" />
        <DashboardStatCard label="Tổng số căn hộ" value={totalApartments} icon={DoorOpen} tone="sky" />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[360px_1fr]">
        <BuildingsListCard buildings={buildings} selectedId={selectedId} loading={loading} onSelect={handleSelectBuilding} />
        <ApartmentsPane
          building={selectedBuilding}
          apartments={selectedId ? apartments : []}
          loading={aptLoading}
          isAdmin={isAdmin}
          busy={busy}
          onCreateApartment={() => setAptDialog({ open: true, editing: null })}
          onEditApartment={(apt) => setAptDialog({ open: true, editing: apt })}
          onToggleApartment={(apt) => void handleToggleApartment(apt)}
          onEditBuilding={(b) => setBuildingDialog({ open: true, editing: b })}
          onToggleBuilding={(b) => void handleToggleBuilding(b)}
        />
      </div>

      <BuildingFormDialog open={buildingDialog.open} editing={buildingDialog.editing} busy={busy} onOpenChange={(open) => setBuildingDialog((s) => ({ ...s, open }))} onSubmit={handleSaveBuilding} />
      <ApartmentFormDialog open={aptDialog.open} building={selectedBuilding} editing={aptDialog.editing} busy={busy} onOpenChange={(open) => setAptDialog((s) => ({ ...s, open }))} onSubmit={handleSaveApartment} />
    </div>
  );
}
