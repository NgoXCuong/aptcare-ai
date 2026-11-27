import type { SessionUser } from "../../common/types/auth.types";
import type { Prisma } from "../../generated/prisma/client";
import { incidentScope } from "../incidents/helpers/incident-policy";
import { INCIDENT_SELECT, presentIncident } from "../incidents/presenters/incident.presenter";

export const OPEN_STATUSES = ["NEW", "RECEIVED", "ASSIGNED", "IN_PROGRESS", "WAITING", "AWAITING_CONFIRMATION", "REOPENED"];
export const ACTION_STATUSES = {
  ADMIN: ["NEW", "RECEIVED", "REOPENED"],
  TECHNICIAN: ["ASSIGNED", "IN_PROGRESS", "WAITING", "REOPENED"],
  RESIDENT: ["AWAITING_CONFIRMATION"],
};

// Lấy phiếu cần hành động theo thứ tự khẩn cấp rồi thời gian chờ, giới hạn trên toàn phạm vi.
export async function attentionItems(tx: Prisma.TransactionClient, actor: SessionUser) {
  const groups = await Promise.all(["CRITICAL", "HIGH", "NORMAL", "LOW"].map((priority) => tx.incidents.findMany({
    where: { AND: [incidentScope(actor), { status: { in: ACTION_STATUSES[actor.role] }, priority }] },
    select: INCIDENT_SELECT, orderBy: [{ created_at: "asc" }, { id: "asc" }], take: 5,
  })));
  return groups.flat().slice(0, 5).map((item) => presentIncident(item, actor));
}
