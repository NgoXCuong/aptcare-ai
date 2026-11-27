"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import type { BuildingOption } from "./user-dialogs";
import type { UserList, UserQuery } from "./users.types";

// Tải dữ liệu theo truy vấn và hủy request cũ để tránh ghi đè kết quả mới.
export function useUsersList(onError: (error: unknown, message: string) => void) {
  const [query, setQuery] = useState<UserQuery>({ page: 1, search: "", sortBy: "createdAt", sortOrder: "desc" });
  const [list, setList] = useState<UserList | null>(null);
  const [buildings, setBuildings] = useState<BuildingOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const load = useCallback(() => { setLoading(true); setRevision((value) => value + 1); }, []);
  const changeQuery = useCallback((next: UserQuery) => { setLoading(true); setQuery(next); }, []);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ ...query, page: String(query.page) });
      Promise.all([api<UserList>(`/users?${params}`, { signal: controller.signal }),
        api<BuildingOption[]>("/users/buildings", { signal: controller.signal })])
        .then(([users, options]) => { if (active) { setList(users); setBuildings(options); } })
        .catch((error: unknown) => { if (active) { setList(null); onError(error, "Không tải được tài khoản. Vui lòng thử lại."); } })
        .finally(() => { if (active) setLoading(false); });
    }, 250);
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [query, revision, onError]);
  return { list, buildings, loading, query, changeQuery, load };
}
