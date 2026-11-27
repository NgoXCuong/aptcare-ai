import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from "@nestjs/common";
import type { Response } from "express";
import { Prisma } from "../../generated/prisma/client";

// Chuyển đổi các mã lỗi Prisma phổ biến thành phản hồi HTTP tiếng Việt rõ ràng
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  // Ánh xạ lỗi trùng khóa, xung đột giao dịch hoặc không tìm thấy bản ghi
  catch(
    exception: Prisma.PrismaClientKnownRequestError,
    host: ArgumentsHost,
  ) {
    const response = host.switchToHttp().getResponse<Response>();
    if (exception.code === "P2002") {
      return response.status(HttpStatus.CONFLICT).json({
        statusCode: HttpStatus.CONFLICT,
        message: "Dữ liệu đã tồn tại. Vui lòng kiểm tra lại.",
      });
    }
    if (exception.code === "P2034") {
      return response.status(HttpStatus.CONFLICT).json({
        statusCode: HttpStatus.CONFLICT,
        message: "Dữ liệu vừa thay đổi. Vui lòng tải lại và thử lại.",
      });
    }
    if (exception.code === "P2025") {
      return response.status(HttpStatus.NOT_FOUND).json({
        statusCode: HttpStatus.NOT_FOUND,
        message: "Không tìm thấy dữ liệu yêu cầu.",
      });
    }
    return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: "Lỗi xử lý dữ liệu hệ thống.",
    });
  }
}
