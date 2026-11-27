"use client";
import { useState } from "react";
import type { RowSelectionState, Updater } from "@tanstack/react-table";

// Gắn lựa chọn với tập dữ liệu hiện tại để không chọn lại nhầm người sau lọc/tải lại.
export function useTableSelection<T>(data: T[]) {
  const [selection, setSelection] = useState<{ data: T[]; rows: RowSelectionState }>({ data, rows: {} });
  const setRowSelection = (update: Updater<RowSelectionState>) => setSelection((previous) => ({
    data, rows: typeof update === "function" ? update(previous.data === data ? previous.rows : {}) : update,
  }));
  return { rowSelection: selection.data === data ? selection.rows : {}, setRowSelection };
}
