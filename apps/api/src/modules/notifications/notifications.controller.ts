import {
  BadRequestException,
  Controller,
  DefaultValuePipe,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Query,
} from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/decorators/auth.decorators";
import type { SessionUser } from "../../common/types/auth.types";
import { NotificationsService } from "./notifications.service";

@ApiTags("Notifications")
@ApiCookieAuth()
@Controller("notifications")
export class NotificationsController {
  constructor(
    @Inject(NotificationsService)
    private readonly notifications: NotificationsService,
  ) {}

  // Lấy danh sách thông báo trong ứng dụng và số chưa đọc
  @Get()
  list(
    @CurrentUser() actor: SessionUser,
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    if (page < 1 || page > 10000) {
      throw new BadRequestException("Trang không hợp lệ.");
    }
    return this.notifications.list(actor, page);
  }

  // Đánh dấu toàn bộ thông báo của người dùng là đã đọc
  @Patch("read-all")
  markAllRead(@CurrentUser() actor: SessionUser) {
    return this.notifications.markAllRead(actor);
  }

  // Đánh dấu một thông báo cụ thể là đã đọc
  @Patch(":id/read")
  markRead(
    @CurrentUser() actor: SessionUser,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.notifications.markRead(actor, id);
  }
}
