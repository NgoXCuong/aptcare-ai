import { Module } from "@nestjs/common";
import { BuildingsController } from "./buildings.controller";
import { BuildingsService } from "./buildings.service";

// Module quản lý tòa nhà và căn hộ của chung cư
@Module({
  controllers: [BuildingsController],
  providers: [BuildingsService],
  exports: [BuildingsService],
})
export class BuildingsModule {}
