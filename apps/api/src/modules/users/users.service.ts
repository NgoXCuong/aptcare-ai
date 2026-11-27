import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import { hashPassword } from "../../common/utils/password.util";
import { UsersQueryDto } from "./dto/users-query.dto";
import { CreateUserDto } from "./dto/users.dto";
import { safeUser, safeUserSelect } from "./presenters/user.presenter";

@Injectable()
export class UsersService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}
  // Tìm theo họ tên/email và sắp xếp ổn định trên toàn bộ tập tài khoản.
  async list(query: UsersQueryDto) {
    const { page, search, sortBy, sortOrder } = query;
    const take = 20;
    const where: Prisma.usersWhereInput = search ? { OR: [
      { full_name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ] } : {};
    const fields = { fullName: "full_name", email: "email", role: "role", createdAt: "created_at" } as const;
    const orderBy: Prisma.usersOrderByWithRelationInput[] = sortBy === "status"
      ? [{ is_active: sortOrder }, { account_state: sortOrder }]
      : [{ [fields[sortBy]]: sortOrder }];
    orderBy.push({ id: sortOrder });
    const [users, total] = await this.prisma.$transaction([
      this.prisma.users.findMany({ where, select: safeUserSelect, orderBy, skip: (page - 1) * take, take }),
      this.prisma.users.count({ where }),
    ], { isolationLevel: "RepeatableRead" });
    return { items: users.map(safeUser), total, page, pageSize: take };
  }
  buildings() {
    return this.prisma.buildings.findMany({
      where: { is_active: true },
      select: { id: true, code: true, name: true },
      orderBy: { code: "asc" },
    });
  }
  async create(dto: CreateUserDto) {
    const staff = dto.role === "TECHNICIAN";
    if (staff && !dto.buildingId)
      throw new BadRequestException("Nhân sự cần được chọn tòa phụ trách.");
    if (!staff && dto.buildingId)
      throw new BadRequestException(
        "Chỉ kỹ thuật viên được gán tòa trực tiếp; cư dân liên kết căn hộ qua membership.",
      );
    if (
      staff &&
      !(await this.prisma.buildings.findFirst({
        where: { id: dto.buildingId, is_active: true },
        select: { id: true },
      }))
    )
      throw new BadRequestException(
        "Tòa nhà không tồn tại hoặc đã ngừng hoạt động.",
      );
    try {
      const user = await this.prisma.users.create({
        data: {
          email: dto.email,
          full_name: dto.fullName,
          password_hash: await hashPassword(dto.password),
          role: dto.role,
          building_id: staff ? dto.buildingId : null,
          phone: dto.phone ?? null,
        },
        select: safeUserSelect,
      });
      return { user: safeUser(user) };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      )
        throw new ConflictException("Email đã được sử dụng.");
      throw error;
    }
  }
  async setStatus(id: string, isActive: boolean, actorId: string) {
    if (id === actorId && !isActive)
      throw new BadRequestException(
        "Bạn không thể tự khóa tài khoản đang sử dụng.",
      );
    try {
      const user = await this.prisma.$transaction(
        async (tx) => {
          const actor = await tx.users.findUnique({
            where: { id: actorId },
            select: { is_active: true, role: true },
          });
          if (!actor?.is_active || actor.role !== "ADMIN")
            throw new BadRequestException(
              "Tài khoản thao tác không còn quyền quản trị.",
            );
          const target = await tx.users.findUnique({
            where: { id },
            select: { id: true, role: true, is_active: true },
          });
          if (!target) throw new NotFoundException("Không tìm thấy tài khoản.");
          if (
            !isActive &&
            target.role === "ADMIN" &&
            target.is_active &&
            (await tx.users.count({
              where: { role: "ADMIN", is_active: true },
            })) <= 1
          )
            throw new BadRequestException(
              "Phải giữ ít nhất một quản trị viên hoạt động.",
            );
          return tx.users.update({
            where: { id },
            data: { is_active: isActive, token_version: { increment: 1 } },
            select: safeUserSelect,
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
      return { user: safeUser(user) };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034"
      )
        throw new ConflictException(
          "Tài khoản vừa thay đổi. Vui lòng thử lại.",
        );
      throw error;
    }
  }
}
