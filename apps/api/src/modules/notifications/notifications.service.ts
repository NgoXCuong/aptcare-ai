import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { Prisma } from "../../generated/prisma/client";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import type { SessionUser } from "../../common/types/auth.types";

export interface CreateNotificationInput {
  userId: string;
  incidentId?: string | null;
  title: string;
  body: string;
}

@Injectable()
export class NotificationsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  // Tạo thông báo trong cùng giao dịch nghiệp vụ cho một người nhận
  async createInTx(
    tx: Prisma.TransactionClient,
    input: CreateNotificationInput,
  ) {
    await tx.notifications.create({
      data: {
        user_id: input.userId,
        incident_id: input.incidentId ?? null,
        title: input.title.slice(0, 200),
        body: input.body,
      },
    });
  }

  // Lấy danh sách thông báo phân trang và số lượng chưa đọc của người dùng hiện tại
  async list(actor: SessionUser, page: number) {
    const take = 15;
    const where = { user_id: actor.id };
    const [rows, total, unreadCount] = await this.prisma.$transaction([
      this.prisma.notifications.findMany({
        where,
        select: {
          id: true,
          incident_id: true,
          title: true,
          body: true,
          read_at: true,
          created_at: true,
        },
        orderBy: [{ created_at: "desc" }, { id: "desc" }],
        take,
        skip: (page - 1) * take,
      }),
      this.prisma.notifications.count({ where }),
      this.prisma.notifications.count({
        where: { user_id: actor.id, read_at: null },
      }),
    ]);

    return {
      items: rows.map((row) => ({
        id: row.id,
        incidentId: row.incident_id,
        title: row.title,
        body: row.body,
        readAt: row.read_at,
        createdAt: row.created_at,
      })),
      total,
      unreadCount,
      page,
      pageSize: take,
    };
  }

  // Đánh dấu một thông báo thuộc người dùng hiện tại là đã đọc
  async markRead(actor: SessionUser, id: string) {
    const result = await this.prisma.notifications.updateMany({
      where: { id, user_id: actor.id, read_at: null },
      data: { read_at: new Date() },
    });
    if (!result.count) {
      const exists = await this.prisma.notifications.findFirst({
        where: { id, user_id: actor.id },
        select: { id: true },
      });
      if (!exists) throw new NotFoundException("Không tìm thấy thông báo.");
    }
    return { message: "Đã đánh dấu đã đọc." };
  }

  // Đánh dấu tất cả thông báo chưa đọc của người dùng hiện tại là đã đọc
  async markAllRead(actor: SessionUser) {
    await this.prisma.notifications.updateMany({
      where: { user_id: actor.id, read_at: null },
      data: { read_at: new Date() },
    });
    return { message: "Đã đánh dấu tất cả thông báo là đã đọc." };
  }
}
