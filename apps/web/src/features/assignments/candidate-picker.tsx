"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { IncidentSelectField } from "@/features/incidents/incident-fields";
import { authErrorMessage } from "@/features/auth/auth-error";
import type { CandidatePage } from "./assignments.types";

// Tải gợi ý đã phân trang và bỏ phản hồi cũ khi quản lý chuyển trang.
function useCandidates(id: string, page: number) {
  const [data, setData] = useState<{ page: number; result: CandidatePage } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    api<CandidatePage>(`/incidents/${id}/assignment/candidates?page=${page}`)
      .then((result) => {
        if (active) {
          setData({ page, result });
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(authErrorMessage(err, "Chưa thể tải gợi ý."));
      });
    return () => {
      active = false;
    };
  }, [id, page]);
  return { data: data?.page === page ? data.result : null, error };
}

// Phân trang gợi ý mà không giữ lựa chọn từ trang ứng viên cũ.
function CandidatePagination({
  page,
  data,
  disabled,
  change,
}: {
  page: number;
  data: CandidatePage;
  disabled: boolean;
  change: (page: number) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={disabled || page <= 1}
        onClick={() => {
          change(page - 1);
        }}
      >
        Người trước
      </Button>
      <span className="text-xs">
        Trang {page} · {data.total} người
      </span>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={disabled || page * data.pageSize >= data.total}
        onClick={() => {
          change(page + 1);
        }}
      >
        Người sau
      </Button>
    </div>
  );
}

// Định dạng gợi ý nhân sự kèm chuyên môn và số việc đang xử lý.
function candidateOptions(data: CandidatePage, currentId?: string): [string, string][] {
  return data.items
    .filter((item) => item.id !== currentId)
    .map((item): [string, string] => [
      item.id,
      `${item.fullName} · ${item.matchesCategory ? "Đúng chuyên môn" : "Khác/chưa có chuyên môn"} · ${item.activeWorkload} việc`,
    ]);
}

// Cho quản lý chọn người thật theo chuyên môn/tải việc, không tự động quyết định phân công.
export function CandidatePicker({ id, currentId, disabled }: { id: string; currentId?: string; disabled: boolean }) {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState("");
  const { data, error } = useCandidates(id, page);
  if (error)
    return (
      <p role="alert" className="text-sm text-destructive">
        {error} Hãy đóng và mở lại để thử.
      </p>
    );
  if (!data) return <p role="status">Đang tải kỹ thuật viên sẵn sàng…</p>;
  const options = candidateOptions(data, currentId);
  return (
    <div className="space-y-3">
      <IncidentSelectField
        label="Kỹ thuật viên nhận việc"
        name="technicianId"
        value={selected}
        onChange={setSelected}
        disabled={disabled}
        placeholder="Chọn người phụ trách"
        options={options}
      />
      <p className="text-xs text-muted-foreground">
        Gợi ý theo quy tắc: đúng chuyên môn trước, sau đó ít việc hơn. Chỉ hiện người sẵn sàng cùng tòa; khi chọn khác
        chuyên môn, hãy giải thích trong lý do.
      </p>
      {!options.length && (
        <p className="text-sm">
          Trang này không có người thay thế phù hợp. Có thể kiểm tra trạng thái sẵn sàng hoặc chuyển trang.
        </p>
      )}
      <CandidatePagination
        page={page}
        data={data}
        disabled={disabled}
        change={(value) => {
          setSelected("");
          setPage(value);
        }}
      />
    </div>
  );
}
