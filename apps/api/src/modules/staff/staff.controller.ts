import { Body, Controller, Get, Inject, Param, ParseUUIDPipe, Patch, Query } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, Roles } from "../../common/decorators/auth.decorators";
import type { SessionUser } from "../../common/types/auth.types";
import { StaffQueryDto, UpdateStaffDto } from "./dto/staff.dto";
import { StaffService } from "./staff.service";

@ApiTags("Staff")
@ApiCookieAuth()
@Roles("ADMIN", "TECHNICIAN")
@Controller("staff")
export class StaffController {
  constructor(@Inject(StaffService) private readonly staff: StaffService) {}
  // Lấy danh sách kỹ thuật viên theo phạm vi quyền và bộ lọc.
  @Get()
  list(@CurrentUser() actor: SessionUser, @Query() query: StaffQueryDto) {
    return this.staff.list(actor, query);
  }
  // Cập nhật hồ sơ có kiểm tra phiên bản và giới hạn trường theo vai trò.
  @Patch(":id")
  update(@CurrentUser() actor: SessionUser, @Param("id", ParseUUIDPipe) id: string, @Body() dto: UpdateStaffDto) {
    return this.staff.update(actor, id, dto);
  }
}
