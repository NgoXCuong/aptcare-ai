import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import type { SessionUser } from "../../common/types/auth.types";
import type {
  CreateIncidentCategoryDto,
  UpdateIncidentCategoryDto,
} from "./dto/incident-categories.dto";

const CATEGORY_SELECT = {
  code: true,
  name: true,
  description: true,
  is_active: true,
} as const;

// Định dạng bản ghi danh mục sự cố trả về chuẩn camelCase cho API
function presentCategory(row: {
  code: string;
  name: string;
  description: string | null;
  is_active: boolean;
}) {
  return {
    code: row.code,
    name: row.name,
    description: row.description,
    isActive: row.is_active,
  };
}

@Injectable()
export class IncidentCategoriesService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  // Lấy danh sách danh mục sự cố (quản trị viên có thể xem cả mục đã ẩn)
  async list(actor: SessionUser, includeInactive = false) {
    const where =
      actor.role === "ADMIN" && includeInactive ? {} : { is_active: true };
    const rows = await this.prisma.incident_categories.findMany({
      where,
      select: CATEGORY_SELECT,
      orderBy: [{ code: "asc" }],
    });
    return { items: rows.map(presentCategory), total: rows.length };
  }

  // Tạo danh mục sự cố mới có mã ổn định dùng cho nghiệp vụ và nhãn ML
  async create(dto: CreateIncidentCategoryDto) {
    try {
      const row = await this.prisma.incident_categories.create({
        data: {
          code: dto.code,
          name: dto.name,
          description: dto.description || null,
        },
        select: CATEGORY_SELECT,
      });
      return presentCategory(row);
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        throw new ConflictException("Mã danh mục sự cố đã tồn tại.");
      }
      throw err;
    }
  }

  // Cập nhật tên, mô tả hoặc trạng thái hoạt động của danh mục sự cố
  async update(rawCode: string, dto: UpdateIncidentCategoryDto) {
    const code = rawCode.trim().toUpperCase();
    if (
      dto.name === undefined &&
      dto.description === undefined &&
      dto.isActive === undefined
    ) {
      throw new BadRequestException("Không có dữ liệu cần cập nhật.");
    }
    try {
      const row = await this.prisma.incident_categories.update({
        where: { code },
        data: {
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          ...(dto.description !== undefined
            ? { description: dto.description || null }
            : {}),
          ...(dto.isActive !== undefined ? { is_active: dto.isActive } : {}),
        },
        select: CATEGORY_SELECT,
      });
      return presentCategory(row);
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2025"
      ) {
        throw new NotFoundException("Không tìm thấy danh mục sự cố.");
      }
      throw err;
    }
  }
}
