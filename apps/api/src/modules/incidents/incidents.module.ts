import { Module } from "@nestjs/common";
import { StorageModule } from "../../infrastructure/storage/storage.module";
import { IncidentsController } from "./incidents.controller";
import { IncidentsService } from "./incidents.service";
import { IncidentWorkflowService } from "./incident-workflow.service";
import { IncidentAttachmentsService } from "./incident-attachments.service";
import { IncidentCommentsService } from "./incident-comments.service";
import { IncidentCostFeedbackService } from "./incident-cost-feedback.service";

// Lắp ráp tiếp nhận phiếu, lịch sử, workflow, ảnh, bình luận, chi phí và đánh giá.
@Module({
  imports: [StorageModule],
  controllers: [IncidentsController],
  providers: [
    IncidentsService,
    IncidentWorkflowService,
    IncidentAttachmentsService,
    IncidentCommentsService,
    IncidentCostFeedbackService,
  ],
})
export class IncidentsModule {}
