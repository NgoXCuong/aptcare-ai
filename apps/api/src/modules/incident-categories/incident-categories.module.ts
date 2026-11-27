import { Module } from "@nestjs/common";
import { IncidentCategoriesController } from "./incident-categories.controller";
import { IncidentCategoriesService } from "./incident-categories.service";

// Module quản lý danh mục nhóm sự cố dùng chung cho nghiệp vụ và ML
@Module({
  controllers: [IncidentCategoriesController],
  providers: [IncidentCategoriesService],
  exports: [IncidentCategoriesService],
})
export class IncidentCategoriesModule {}
