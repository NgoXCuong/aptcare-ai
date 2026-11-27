import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, Roles } from "../../common/decorators/auth.decorators";
import type { SessionUser } from "../../common/types/auth.types";
import {
  CreateApartmentDto,
  CreateBuildingDto,
  UpdateApartmentDto,
  UpdateBuildingDto,
} from "./dto/buildings.dto";
import { BuildingsService } from "./buildings.service";

@ApiTags("Buildings")
@ApiCookieAuth()
@Controller("buildings")
export class BuildingsController {
  constructor(
    @Inject(BuildingsService) private readonly buildings: BuildingsService,
  ) {}

  // Lấy danh sách tòa nhà trong phạm vi quyền của tài khoản hiện tại
  @Get()
  list(
    @CurrentUser() actor: SessionUser,
    @Query("includeInactive") includeInactive?: string,
  ) {
    return this.buildings.listBuildings(actor, includeInactive === "true");
  }

  // Lấy chi tiết một tòa nhà theo mã UUID
  @Get(":id")
  detail(
    @CurrentUser() actor: SessionUser,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.buildings.getBuilding(actor, id);
  }

  // Tạo tòa nhà mới (chỉ dành cho quản trị viên)
  @Roles("ADMIN")
  @Post()
  create(@Body() dto: CreateBuildingDto) {
    return this.buildings.createBuilding(dto);
  }

  // Cập nhật thông tin hoặc bật/tắt tòa nhà (chỉ dành cho quản trị viên)
  @Roles("ADMIN")
  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateBuildingDto,
  ) {
    return this.buildings.updateBuilding(id, dto);
  }

  // Lấy danh sách căn hộ thuộc tòa nhà theo quyền truy cập
  @Get(":id/apartments")
  listApartments(
    @CurrentUser() actor: SessionUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Query("includeInactive") includeInactive?: string,
  ) {
    return this.buildings.listApartments(actor, id, includeInactive === "true");
  }

  // Tạo căn hộ mới trong tòa nhà (chỉ dành cho quản trị viên)
  @Roles("ADMIN")
  @Post(":id/apartments")
  createApartment(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: CreateApartmentDto,
  ) {
    return this.buildings.createApartment(id, dto);
  }

  // Cập nhật thông tin hoặc trạng thái hoạt động của căn hộ (chỉ dành cho quản trị viên)
  @Roles("ADMIN")
  @Patch(":id/apartments/:apartmentId")
  updateApartment(
    @Param("id", ParseUUIDPipe) id: string,
    @Param("apartmentId", ParseUUIDPipe) apartmentId: string,
    @Body() dto: UpdateApartmentDto,
  ) {
    return this.buildings.updateApartment(id, apartmentId, dto);
  }
}
