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
  Res,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { Response } from "express";
import { CurrentUser, Roles } from "../../common/decorators/auth.decorators";
import type { SessionUser } from "../../common/types/auth.types";
import {
  CreateIncidentDto,
  IncidentHistoryQueryDto,
  IncidentQueryDto,
  IncidentStatusDto,
  IncidentTriageDto,
} from "./dto/incidents.dto";
import {
  CreateIncidentCommentDto,
  CreateIncidentFeedbackDto,
  UpdateIncidentCostDto,
} from "./dto/incident-phase3.dto";
import { IncidentsService } from "./incidents.service";
import { IncidentWorkflowService } from "./incident-workflow.service";
import { IncidentAttachmentsService } from "./incident-attachments.service";
import { IncidentCommentsService } from "./incident-comments.service";
import { IncidentCostFeedbackService } from "./incident-cost-feedback.service";

@ApiTags("Incidents")
@ApiCookieAuth()
@Controller("incidents")
export class IncidentsController {
  constructor(
    @Inject(IncidentsService) private readonly incidents: IncidentsService,
    @Inject(IncidentWorkflowService) private readonly workflow: IncidentWorkflowService,
    @Inject(IncidentAttachmentsService) private readonly attachments: IncidentAttachmentsService,
    @Inject(IncidentCommentsService) private readonly comments: IncidentCommentsService,
    @Inject(IncidentCostFeedbackService) private readonly costFeedback: IncidentCostFeedbackService,
  ) {}

  // Lấy danh sách phiếu được phép xem theo bộ lọc và trang.
  @Get()
  list(@CurrentUser() actor: SessionUser, @Query() query: IncidentQueryDto) {
    return this.incidents.list(actor, query);
  }

  // Tạo phiếu cho chính cư dân đã có membership còn hiệu lực.
  @Roles("RESIDENT")
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post()
  create(@CurrentUser() actor: SessionUser, @Body() dto: CreateIncidentDto) {
    return this.incidents.create(actor, dto);
  }

  // Lấy chi tiết mà không công khai dữ liệu nội bộ.
  @Get(":id")
  detail(@CurrentUser() actor: SessionUser, @Param("id", ParseUUIDPipe) id: string) {
    return this.incidents.detail(actor, id);
  }

  // Lấy lịch sử nghiệp vụ công khai đã phân trang.
  @Get(":id/history")
  history(
    @CurrentUser() actor: SessionUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Query() query: IncidentHistoryQueryDto,
  ) {
    return this.incidents.history(actor, id, query.page);
  }

  // Tiếp nhận, từ chối, hủy hoặc xác nhận kết quả theo trạng thái hợp lệ.
  @Roles("RESIDENT", "ADMIN")
  @Patch(":id/status")
  status(@CurrentUser() actor: SessionUser, @Param("id", ParseUUIDPipe) id: string, @Body() dto: IncidentStatusDto) {
    return this.workflow.status(actor, id, dto);
  }

  // Ban quản lý xác nhận phân loại và mức ưu tiên.
  @Roles("ADMIN")
  @Patch(":id/triage")
  triage(@CurrentUser() actor: SessionUser, @Param("id", ParseUUIDPipe) id: string, @Body() dto: IncidentTriageDto) {
    return this.workflow.triage(actor, id, dto);
  }

  // Liệt kê ảnh đính kèm báo cáo cho người xem phiếu.
  @Get(":id/attachments")
  images(@CurrentUser() actor: SessionUser, @Param("id", ParseUUIDPipe) id: string) {
    return this.attachments.list(actor, id);
  }

  // Nhận một ảnh báo cáo tối đa 5 MB; controller không tin MIME do trình duyệt cung cấp.
  @Roles("RESIDENT")
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post(":id/attachments")
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 } }))
  upload(
    @CurrentUser() actor: SessionUser,
    @Param("id", ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.attachments.upload(actor, id, file);
  }

  // Trả ảnh riêng tư với MIME cố định và không cache nội dung cư dân.
  @Get(":id/attachments/:attachmentId")
  async image(
    @CurrentUser() actor: SessionUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Param("attachmentId", ParseUUIDPipe) attachmentId: string,
    @Res() response: Response,
  ) {
    const buffer = await this.attachments.read(actor, id, attachmentId);
    response
      .set({
        "Content-Type": "image/jpeg",
        "Cross-Origin-Resource-Policy": "same-site",
        "Content-Disposition": 'inline; filename="report.jpg"',
      })
      .send(buffer);
  }

  // Lấy danh sách bình luận theo phiếu (cư dân không nhận ghi chú nội bộ).
  @Get(":id/comments")
  listComments(
    @CurrentUser() actor: SessionUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Query() query: IncidentHistoryQueryDto,
  ) {
    return this.comments.list(actor, id, query.page);
  }

  // Gửi bình luận hoặc ghi chú nội bộ lên phiếu sự cố.
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @Post(":id/comments")
  createComment(
    @CurrentUser() actor: SessionUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: CreateIncidentCommentDto,
  ) {
    return this.comments.create(actor, id, dto);
  }

  // Ban quản lý ghi nhận chi phí dự kiến, thực tế và nguồn chi của sự cố.
  @Roles("ADMIN")
  @Patch(":id/cost")
  updateCost(
    @CurrentUser() actor: SessionUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateIncidentCostDto,
  ) {
    return this.costFeedback.updateCost(actor, id, dto);
  }

  // Cư dân gửi đánh giá mức độ hài lòng sau khi phiếu đã đóng.
  @Roles("RESIDENT")
  @Post(":id/feedback")
  submitFeedback(
    @CurrentUser() actor: SessionUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: CreateIncidentFeedbackDto,
  ) {
    return this.costFeedback.submitFeedback(actor, id, dto);
  }
}
