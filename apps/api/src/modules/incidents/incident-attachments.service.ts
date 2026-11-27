import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import { PrivateImageService } from "../../infrastructure/storage/private-image.service";
import type { SessionUser } from "../../common/types/auth.types";
import { incidentScope, scopedIncident } from "./helpers/incident-policy";
import { incidentTransaction } from "./helpers/incident-transaction";

@Injectable()
export class IncidentAttachmentsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(PrivateImageService) private readonly storage: PrivateImageService,
  ) {}

  // Liệt kê ảnh báo cáo công khai trên phiếu trong phạm vi quyền, không lộ object_key.
  async list(actor: SessionUser, id: string) {
    await scopedIncident(this.prisma, actor, id);
    const items = await this.prisma.incident_attachments.findMany({
      where: { incident_id: id, is_internal: false, purpose: "REPORT", incidents: incidentScope(actor) },
      select: { id: true, original_name: true, byte_size: true, created_at: true },
      orderBy: { created_at: "asc" },
    });
    return {
      items: items.map((item) => ({
        id: item.id,
        name: item.original_name,
        byteSize: item.byte_size.toString(),
        createdAt: item.created_at,
      })),
    };
  }

  // Cư dân thêm tối đa năm ảnh báo cáo; mỗi tệp được kiểm tra trước khi lưu metadata.
  async upload(actor: SessionUser, id: string, file: Express.Multer.File) {
    await scopedIncident(this.prisma, actor, id);
    const stored = await this.storage.save(file);
    try {
      return await incidentTransaction(this.prisma, actor, async (tx) => {
        const item = await scopedIncident(tx, actor, id);
        if (["CLOSED", "REJECTED", "CANCELLED"].includes(item.status))
          throw new BadRequestException("Phiếu đã kết thúc, không thể bổ sung ảnh.");
        if ((await tx.incident_attachments.count({ where: { incident_id: id, purpose: "REPORT" } })) >= 5)
          throw new BadRequestException("Mỗi phiếu nhận tối đa 5 ảnh báo cáo.");
        const row = await tx.incident_attachments.create({
          data: {
            incident_id: id,
            uploaded_by: actor.id,
            object_key: stored.key,
            original_name: file.originalname.normalize("NFC").slice(0, 180),
            mime_type: "image/jpeg",
            byte_size: stored.size,
            purpose: "REPORT",
            is_internal: false,
          },
          select: { id: true },
        });
        return { id: row.id, message: "Đã thêm ảnh báo cáo." };
      });
    } catch (error) {
      await this.storage.discard(stored.key);
      throw error;
    }
  }

  // Xác thực lại quyền trên mỗi lần tải ảnh, chỉ trả tệp báo cáo không phải nội bộ.
  async read(actor: SessionUser, incidentId: string, attachmentId: string) {
    const row = await this.prisma.incident_attachments.findFirst({
      where: {
        id: attachmentId,
        incident_id: incidentId,
        purpose: "REPORT",
        is_internal: false,
        incidents: incidentScope(actor),
      },
      select: { object_key: true },
    });
    if (!row) throw new NotFoundException("Không tìm thấy ảnh trong phạm vi truy cập.");
    return this.storage.read(row.object_key);
  }
}
