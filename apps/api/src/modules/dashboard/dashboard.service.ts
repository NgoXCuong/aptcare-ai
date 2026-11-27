import { Inject, Injectable } from "@nestjs/common";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import type { SessionUser } from "../../common/types/auth.types";
import { incidentScope } from "../incidents/helpers/incident-policy";
import { ACTION_STATUSES, OPEN_STATUSES, attentionItems } from "./dashboard.policy";

@Injectable()
export class DashboardService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  // Tổng hợp toàn bộ phạm vi được phép trong cùng snapshot, không đếm một trang Kanban.
  async overview(actor: SessionUser) {
    return this.prisma.$transaction(async (tx) => {
      const scope = incidentScope(actor);
      const [statusGroups, priorities, attention, activity, pendingApplications] = await Promise.all([
        tx.incidents.groupBy({ by: ["status"], where: scope, _count: { _all: true } }),
        tx.incidents.groupBy({ by: ["priority"], where: { AND: [scope, { status: { in: OPEN_STATUSES } }] }, _count: { _all: true } }),
        attentionItems(tx, actor),
        tx.incident_history.findMany({
          where: { incidents: scope, event_type: { in: ["CREATED", "STATUS", "CATEGORY", "PRIORITY", "ASSIGNMENT", "WORKLOG"] } },
          select: { id: true, event_type: true, created_at: true, users: { select: { full_name: true } },
            incidents: { select: { id: true, ticket_no: true, title: true, status: true } } },
          orderBy: { id: "desc" }, take: 6,
        }),
        actor.role === "ADMIN" ? tx.residentApplication.count({ where: { status: "PENDING", user: {
          is_active: true, account_state: "ACTIVE", email_verified_at: { not: null },
        } } }) : Promise.resolve(null),
      ]);
      const statuses = Object.fromEntries(statusGroups.map((item) => [item.status, item._count._all]));
      return {
        generatedAt: new Date().toISOString(), statuses,
        total: statusGroups.reduce((sum, item) => sum + item._count._all, 0),
        open: OPEN_STATUSES.reduce((sum, status) => sum + (statuses[status] ?? 0), 0),
        needsAction: ACTION_STATUSES[actor.role].reduce((sum, status) => sum + (statuses[status] ?? 0), 0),
        priorities: Object.fromEntries(priorities.map((item) => [item.priority, item._count._all])),
        pendingApplications, attention,
        activity: activity.map((item) => ({ id: item.id.toString(), eventType: item.event_type, createdAt: item.created_at,
          actorName: item.users.full_name, incident: { id: item.incidents.id, ticketNo: item.incidents.ticket_no.toString(),
            title: item.incidents.title, status: item.incidents.status } })),
      };
    }, { isolationLevel: "RepeatableRead" });
  }
}
