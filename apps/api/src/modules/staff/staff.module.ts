import { Module } from "@nestjs/common";
import { StaffController } from "./staff.controller";
import { StaffService } from "./staff.service";

// Cung cấp quản lý chuyên môn, sẵn sàng và tải công việc của kỹ thuật viên.
@Module({ controllers: [StaffController], providers: [StaffService] })
export class StaffModule {}
