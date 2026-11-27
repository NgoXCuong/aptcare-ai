import { Module } from "@nestjs/common";
import { NotificationsModule } from "../notifications/notifications.module";
import { AssignmentsController } from "./assignments.controller";
import { AssignmentsService } from "./assignments.service";
import { AssignmentReadService } from "./assignment-read.service";
import { TechnicianWorkService } from "./technician-work.service";

// Lắp ráp phân công, gợi ý theo quy tắc và cập nhật công việc hiện trường.
@Module({
  imports: [NotificationsModule],
  controllers: [AssignmentsController],
  providers: [AssignmentsService, AssignmentReadService, TechnicianWorkService],
})
export class AssignmentsModule {}
