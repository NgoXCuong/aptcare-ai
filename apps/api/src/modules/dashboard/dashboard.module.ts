import { Controller, Get, Inject, Module } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/decorators/auth.decorators";
import type { SessionUser } from "../../common/types/auth.types";
import { DashboardService } from "./dashboard.service";

@ApiTags("Dashboard")
@ApiCookieAuth()
@Controller("dashboard")
class DashboardController {
  constructor(@Inject(DashboardService) private readonly dashboard: DashboardService) {}
  // Trả tổng quan tương ứng với actor đã xác thực, không nhận phạm vi từ client.
  @Get()
  overview(@CurrentUser() actor: SessionUser) { return this.dashboard.overview(actor); }
}

// Lắp ráp API tổng quan vận hành sử dụng chung policy sự cố hiện hành.
@Module({ controllers: [DashboardController], providers: [DashboardService] })
export class DashboardModule {}
