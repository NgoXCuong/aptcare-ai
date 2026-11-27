"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import { authErrorMessage } from "@/features/auth/auth-error";
import type { ApartmentOption, BuildingOption, CategoryOption } from "./incidents.types";

// Tải các lựa chọn thực từ API và bỏ qua phản hồi sau khi rời màn hình.
export function useIncidentOptions() {
  const [options, setOptions] = useState<{ buildings: BuildingOption[]; categories: CategoryOption[] } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    Promise.all([
      api<{ items: BuildingOption[] }>("/buildings"),
      api<{ items: CategoryOption[] }>("/incident-categories"),
    ])
      .then(([buildings, categories]) => {
        if (active) {
          setOptions({ buildings: buildings.items, categories: categories.items });
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(authErrorMessage(err, "Chưa tải được vị trí và danh mục. Hãy tải lại trang."));
      });
    return () => {
      active = false;
    };
  }, []);
  return { options, error };
}

// Chỉ đưa căn hộ của tòa đang chọn vào form, không dùng phản hồi của tòa cũ.
export function useIncidentApartments(buildingId: string) {
  const [result, setResult] = useState<{ buildingId: string; items: ApartmentOption[] } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!buildingId) return;
    let active = true;
    api<{ items: ApartmentOption[] }>(`/buildings/${buildingId}/apartments`)
      .then((value) => {
        if (active) {
          setResult({ buildingId, items: value.items });
          setError("");
        }
      })
      .catch(() => {
        if (active) setError("Không tải được căn hộ. Hãy chọn lại tòa hoặc tải lại trang.");
      });
    return () => {
      active = false;
    };
  }, [buildingId]);
  return { apartments: result?.buildingId === buildingId ? result.items : [], error };
}
