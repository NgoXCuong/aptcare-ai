"use client";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BOARD_COLUMNS, incidentDate, PRIORITY_LABELS, STATUS_LABELS } from "./incidents.config";
import type { IncidentItem } from "./incidents.types";

// Hiển thị phiếu thật bằng liên kết có thể dùng bàn phím, giữ thông tin vị trí rõ ràng.
function IncidentCard({ item }: { item: IncidentItem }) {
  return (
    <article className="space-y-3 rounded-xl border bg-card p-4 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-primary">#{item.ticketNo}</span>
        <Badge variant="outline">{PRIORITY_LABELS[item.priority]}</Badge>
      </div>
      <h3 className="break-words text-sm font-bold leading-6">
        <Link className="hover:text-primary hover:underline" href={`/dashboard/incidents/${item.id}`}>
          {item.title}
        </Link>
      </h3>
      <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
        <MapPin size={14} className="mt-0.5 shrink-0" />
        <span>
          {item.building.code} · {item.apartment?.code || "Khu vực chung"}
          <br />
          {item.locationDescription}
        </span>
      </div>
      <Badge variant="secondary">{STATUS_LABELS[item.status]}</Badge>
      <p className="text-xs text-muted-foreground">
        {item.category?.name || "Chưa phân loại"} · {incidentDate(item.createdAt)}
      </p>
      <Button asChild variant="outline" size="sm" className="w-full">
        <Link href={`/dashboard/incidents/${item.id}`}>
          Xem phiếu <ArrowUpRight size={14} />
        </Link>
      </Button>
    </article>
  );
}

// Nhóm đúng dữ liệu trên trang hiện tại, không giả tổng số của toàn bộ từng cột.
export function IncidentBoard({ items }: { items: IncidentItem[] }) {
  return (
    <div className="max-w-full overflow-x-auto pb-3">
      <div className="grid gap-4 md:min-w-[1400px] md:grid-cols-5">
        {BOARD_COLUMNS.map((column) => {
          const cards = items.filter((item) => column.statuses.includes(item.status));
          return (
            <section key={column.name} className="min-w-0 rounded-2xl border bg-muted/45 p-3" aria-label={column.name}>
              <div className="mb-4 flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${column.color}`} />
                <h2 className="text-sm font-bold">{column.name}</h2>
                <Badge className="ml-auto" variant="secondary">
                  {cards.length}
                </Badge>
              </div>
              <div className="space-y-3">
                {cards.map((item) => (
                  <IncidentCard key={item.id} item={item} />
                ))}
                {!cards.length && (
                  <p className="py-8 text-center text-xs text-muted-foreground">Không có phiếu trên trang này.</p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
