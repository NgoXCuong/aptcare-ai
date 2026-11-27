import { ApiError } from "@/lib/api/client";
export function authErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) {
    if (error.status === 429)
      return "Bạn đã gửi quá nhiều yêu cầu. Vui lòng đợi một phút rồi thử lại.";
    return error.message;
  }
  return fallback;
}
