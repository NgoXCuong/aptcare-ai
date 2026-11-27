import { Body, Controller, Get, Inject, Param, ParseUUIDPipe, Patch, Post, Query } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, Roles } from "../../common/decorators/auth.decorators";
import type { SessionUser } from "../../common/types/auth.types";
import { AssignIncidentDto, CandidateQueryDto, TechnicianWorkDto } from "./dto/assignments.dto";
import { AssignmentReadService } from "./assignment-read.service";
import { AssignmentsService } from "./assignments.service";
import { TechnicianWorkService } from "./technician-work.service";

@ApiTags("Assignments")
@ApiCookieAuth()
@Controller("incidents/:id")
export class AssignmentsController {
  constructor(
    @Inject(AssignmentReadService) private readonly reads: AssignmentReadService,
    @Inject(AssignmentsService) private readonly assignments: AssignmentsService,
    @Inject(TechnicianWorkService) private readonly work: TechnicianWorkService,
  ) {}
  // Đọc người phụ trách hiện tại với cùng phạm vi xem phiếu.
  @Get("assignment")
  current(@CurrentUser() user: SessionUser, @Param("id", ParseUUIDPipe) id: string) {
    return this.reads.current(user, id);
  }
  // Gợi ý kỹ thuật viên cùng tòa, sẵn sàng, có phân trang và tải việc thật.
  @Roles("ADMIN")
  @Get("assignment/candidates")
  candidates(
    @CurrentUser() user: SessionUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Query() query: CandidateQueryDto,
  ) {
    return this.reads.candidates(user, id, query.page);
  }
  // Ban quản lý giao hoặc chuyển việc với lý do và phiên bản phiếu.
  @Roles("ADMIN")
  @Post("assignment")
  assign(@CurrentUser() user: SessionUser, @Param("id", ParseUUIDPipe) id: string, @Body() dto: AssignIncidentDto) {
    return this.assignments.assign(user, id, dto);
  }
  // Kỹ thuật viên cập nhật đúng lượt phân công hiện hành của chính mình.
  @Roles("TECHNICIAN")
  @Patch("work")
  update(@CurrentUser() user: SessionUser, @Param("id", ParseUUIDPipe) id: string, @Body() dto: TechnicianWorkDto) {
    return this.work.update(user, id, dto);
  }
}
