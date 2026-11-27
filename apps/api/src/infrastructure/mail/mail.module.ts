import { Global, Module } from "@nestjs/common";
import { AuthMailService } from "./auth-mail.service";

// Module hạ tầng gửi email SMTP dùng chung cho toàn hệ thống
@Global()
@Module({
  providers: [AuthMailService],
  exports: [AuthMailService],
})
export class MailModule {}
