import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, Roles } from "../../common/decorators/auth.decorators";
import type { SessionUser } from "../../common/types/auth.types";
import {
  CreateIncidentCategoryDto,
  UpdateIncidentCategoryDto,
} from "./dto/incident-categories.dto";
import { IncidentCategoriesService } from "./incident-categories.service";

@ApiTags("Incident Categories")
@ApiCookieAuth()
@Controller("incident-categories")
export class IncidentCategoriesController {
  constructor(
    @Inject(IncidentCategoriesService)
    private readonly categories: IncidentCategoriesService,
  ) {}

  // Lấy danh sách danh mục sự cố phục vụ tiếp nhận và phân loại
  @Get()
  list(
    @CurrentUser() actor: SessionUser,
    @Query("includeInactive") includeInactive?: string,
  ) {
    return this.categories.list(actor, includeInactive === "true");
  }

  // Tạo mới một danh mục sự cố (chỉ dành cho quản trị viên)
  @Roles("ADMIN")
  @Post()
  create(@Body() dto: CreateIncidentCategoryDto) {
    return this.categories.create(dto);
  }

  // Cập nhật thông tin hoặc bật/tắt danh mục sự cố (chỉ dành cho quản trị viên)
  @Roles("ADMIN")
  @Patch(":code")
  update(
    @Param("code") code: string,
    @Body() dto: UpdateIncidentCategoryDto,
  ) {
    return this.categories.update(code, dto);
  }
}
