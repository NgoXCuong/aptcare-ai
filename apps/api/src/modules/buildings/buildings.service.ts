import { currentMembership } from '../../common/utils/residence-date.util';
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
  CreateApartmentDto,
  CreateBuildingDto,
  UpdateApartmentDto,
  UpdateBuildingDto,
} from "./dto/buildings.dto";
import {
  APARTMENT_SELECT,
  BUILDING_SELECT,
  presentApartment,
  presentBuilding,
} from "./presenters/buildings.presenter";

@Injectable()
export class BuildingsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  // Xây dựng bộ lọc phạm vi tòa nhà theo vai trò của người dùng hiện tại
  private buildScopeWhere(
    actor: SessionUser,
    includeInactive: boolean,
  ): Prisma.buildingsWhereInput {
    const activeFilter =
      actor.role === "ADMIN" && includeInactive ? {} : { is_active: true };
    if (actor.role === "ADMIN") return activeFilter;
    if (actor.role === "TECHNICIAN") {
      return {
        ...activeFilter,
        id: actor.buildingId ?? "00000000-0000-0000-0000-000000000000",
      };
    }
    return {
      ...activeFilter,
      apartments: {
        some: {
          is_active: true,
          apartment_memberships: {
            some: {
              ...currentMembership(actor.id),
            },
          },
        },
      },
    };
  }

  // Lấy danh sách tòa nhà trong phạm vi được phép truy cập
  async listBuildings(actor: SessionUser, includeInactive = false) {
    const rows = await this.prisma.buildings.findMany({
      where: this.buildScopeWhere(actor, includeInactive),
      select: BUILDING_SELECT,
      orderBy: [{ code: "asc" }],
    });
    return { items: rows.map(presentBuilding), total: rows.length };
  }

  // Lấy thông tin chi tiết một tòa nhà sau khi kiểm tra phạm vi quyền
  async getBuilding(actor: SessionUser, id: string) {
    const row = await this.prisma.buildings.findFirst({
      where: { AND: [{ id }, this.buildScopeWhere(actor, true)] },
      select: BUILDING_SELECT,
    });
    if (!row) {
      throw new NotFoundException("Không tìm thấy tòa nhà trong phạm vi truy cập.");
    }
    return presentBuilding(row);
  }

  // Tạo tòa nhà mới dành cho quản trị viên
  async createBuilding(dto: CreateBuildingDto) {
    try {
      const row = await this.prisma.buildings.create({
        data: {
          code: dto.code,
          name: dto.name,
          address: dto.address || null,
        },
        select: BUILDING_SELECT,
      });
      return presentBuilding(row);
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        throw new ConflictException("Mã tòa nhà đã tồn tại.");
      }
      throw err;
    }
  }

  // Cập nhật tên, địa chỉ hoặc trạng thái hoạt động của tòa nhà
  async updateBuilding(id: string, dto: UpdateBuildingDto) {
    try {
      const row = await this.prisma.buildings.update({
        where: { id },
        data: {
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          ...(dto.address !== undefined ? { address: dto.address || null } : {}),
          ...(dto.isActive !== undefined ? { is_active: dto.isActive } : {}),
        },
        select: BUILDING_SELECT,
      });
      return presentBuilding(row);
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2025"
      ) {
        throw new NotFoundException("Không tìm thấy tòa nhà.");
      }
      throw err;
    }
  }

  // Lấy danh sách căn hộ thuộc tòa nhà theo đúng quyền của người dùng
  async listApartments(
    actor: SessionUser,
    buildingId: string,
    includeInactive = false,
  ) {
    await this.getBuilding(actor, buildingId);
    const activeFilter =
      actor.role === "ADMIN" && includeInactive ? {} : { is_active: true };
    const residentFilter =
      actor.role === "RESIDENT"
        ? {
            apartment_memberships: {
              some: {
                ...currentMembership(actor.id),
              },
            },
          }
        : {};
    const rows = await this.prisma.apartments.findMany({
      where: { building_id: buildingId, ...activeFilter, ...residentFilter },
      select: APARTMENT_SELECT,
      orderBy: [{ floor_label: "asc" }, { code: "asc" }],
    });
    return { items: rows.map(presentApartment), total: rows.length };
  }

  // Tạo căn hộ mới trong một tòa nhà xác định
  async createApartment(buildingId: string, dto: CreateApartmentDto) {
    const building = await this.prisma.buildings.findUnique({
      where: { id: buildingId },
      select: { id: true },
    });
    if (!building) throw new NotFoundException("Không tìm thấy tòa nhà.");
    try {
      const row = await this.prisma.apartments.create({
        data: {
          building_id: buildingId,
          code: dto.code,
          floor_label: dto.floorLabel,
        },
        select: APARTMENT_SELECT,
      });
      return presentApartment(row);
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        throw new ConflictException("Mã căn hộ đã tồn tại trong tòa nhà này.");
      }
      throw err;
    }
  }

  // Cập nhật nhãn tầng hoặc trạng thái hoạt động của căn hộ trong tòa nhà
  async updateApartment(
    buildingId: string,
    apartmentId: string,
    dto: UpdateApartmentDto,
  ) {
    const existing = await this.prisma.apartments.findFirst({
      where: { id: apartmentId, building_id: buildingId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException("Không tìm thấy căn hộ trong tòa nhà này.");
    }
    if (dto.floorLabel === undefined && dto.isActive === undefined) {
      throw new BadRequestException("Không có dữ liệu cần cập nhật.");
    }
    const row = await this.prisma.apartments.update({
      where: { id: apartmentId },
      data: {
        ...(dto.floorLabel !== undefined ? { floor_label: dto.floorLabel } : {}),
        ...(dto.isActive !== undefined ? { is_active: dto.isActive } : {}),
      },
      select: APARTMENT_SELECT,
    });
    return presentApartment(row);
  }
}
