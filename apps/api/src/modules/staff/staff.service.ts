import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import type { SessionUser } from "../../common/types/auth.types";
import { incidentTransaction } from "../incidents/helpers/incident-transaction";
import { assertCategory } from "../incidents/helpers/incident-policy";
import { StaffQueryDto, UpdateStaffDto } from "./dto/staff.dto";
import { presentStaff, STAFF_SELECT, staffWhere, workload } from "./helpers/staff-query";

@Injectable()
export class StaffService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  // Liệt kê hồ sơ kỹ thuật viên và khối lượng việc từ cùng snapshot đã phân trang.
  async list(actor: SessionUser, query: StaffQueryDto) {
    return this.prisma.$transaction(
      async (tx) => {
        const where = staffWhere(actor, query);
        const [rows, total] = await Promise.all([
          tx.users.findMany({
            where,
            select: STAFF_SELECT,
            orderBy: [{ full_name: "asc" }, { id: "asc" }],
            take: 20,
            skip: (query.page - 1) * 20,
          }),
          tx.users.count({ where }),
        ]);
        const counts = await workload(
          tx,
          rows.map((row) => row.id),
        );
        return {
          items: rows.map((row) => presentStaff(row, counts.get(row.id) ?? 0)),
          total,
          page: query.page,
          pageSize: 20,
        };
      },
      { isolationLevel: "RepeatableRead" },
    );
  }

  // Quản lý chuyên môn/sẵn sàng; kỹ thuật viên chỉ đổi trạng thái của chính mình.
  async update(actor: SessionUser, id: string, dto: UpdateStaffDto) {
    if (dto.specialtyCategoryCode === undefined && dto.isAvailable === undefined)
      throw new BadRequestException("Chưa có thông tin cần cập nhật.");
    if (actor.role === "TECHNICIAN" && (id !== actor.id || dto.specialtyCategoryCode !== undefined))
      throw new ForbiddenException("Kỹ thuật viên chỉ cập nhật trạng thái sẵn sàng của chính mình.");
    await incidentTransaction(this.prisma, actor, async (tx) => {
      const row = await tx.users.findFirst({
        where: { AND: [{ id }, staffWhere(actor, new StaffQueryDto())] },
        select: STAFF_SELECT,
      });
      if (!row) throw new NotFoundException("Không tìm thấy kỹ thuật viên trong phạm vi quản lý.");
      if (row.staff_version !== dto.version) throw new ConflictException("Hồ sơ vừa thay đổi. Vui lòng tải lại.");
      if (dto.specialtyCategoryCode && dto.specialtyCategoryCode !== row.specialty_category_code) await assertCategory(tx, dto.specialtyCategoryCode);
      await tx.users.update({
        where: { id, staff_version: dto.version },
        data: {
          specialty_category_code: dto.specialtyCategoryCode,
          is_available: dto.isAvailable,
          staff_version: { increment: 1 },
          updated_at: new Date(),
        },
      });
    });
    return { message: "Đã cập nhật hồ sơ kỹ thuật viên." };
  }
}
