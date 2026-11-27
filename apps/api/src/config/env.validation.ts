// Kiểm tra và chuẩn hóa toàn bộ biến môi trường bắt buộc khi khởi chạy API
export function validateEnv(env: Record<string, unknown>) {
  const port = Number(env.PORT ?? 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT không hợp lệ.");
  }
  const origin = String(env.CORS_ORIGIN ?? "http://localhost:3000");
  const apiOrigin = String(env.API_ORIGIN ?? "http://localhost:4000");
  if (!["http:", "https:"].includes(new URL(origin).protocol)) {
    throw new Error("CORS_ORIGIN không hợp lệ.");
  }
  if (!["http:", "https:"].includes(new URL(apiOrigin).protocol)) {
    throw new Error("API_ORIGIN không hợp lệ.");
  }
  if (
    new URL(origin).origin !== origin ||
    new URL(apiOrigin).origin !== apiOrigin
  ) {
    throw new Error("Origin phải là URL gốc, không có path hoặc dấu / cuối.");
  }
  if (
    env.NODE_ENV === "production" &&
    (new URL(origin).protocol !== "https:" ||
      new URL(apiOrigin).protocol !== "https:")
  ) {
    throw new Error("Production yêu cầu HTTPS.");
  }
  if (!env.DATABASE_URL) {
    throw new Error("Thiếu DATABASE_URL. Sao chép .env.example thành .env.");
  }
  if (typeof env.JWT_SECRET !== "string" || env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET phải có ít nhất 32 ký tự ngẫu nhiên.");
  }
  validateSmtpEnv(env);
  return {
    ...env,
    PORT: port,
    HOST: String(env.HOST ?? "127.0.0.1"),
    CORS_ORIGIN: origin,
    API_ORIGIN: apiOrigin,
  };
}

// Kiểm tra các biến cấu hình SMTP và yêu cầu bảo mật TLS ở môi trường production
function validateSmtpEnv(env: Record<string, unknown>) {
  const smtpPort = Number(env.SMTP_PORT || 1025);
  if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
    throw new Error("SMTP_PORT không hợp lệ.");
  }
  for (const key of ["SMTP_SECURE", "SMTP_REQUIRE_TLS"]) {
    if (env[key] && !["true", "false"].includes(String(env[key]))) {
      throw new Error(`${key} phải là true hoặc false.`);
    }
  }
  if (!!env.SMTP_USER !== !!env.SMTP_PASSWORD) {
    throw new Error("Cần cấu hình đồng thời SMTP_USER và SMTP_PASSWORD.");
  }
  const prodTlsInvalid =
    env.SMTP_SECURE !== "true" && env.SMTP_REQUIRE_TLS !== "true";
  if (
    env.NODE_ENV === "production" &&
    (!env.SMTP_HOST ||
      !env.SMTP_FROM ||
      String(env.MAIL_ENCRYPTION_KEY || "").length < 32 ||
      prodTlsInvalid)
  ) {
    throw new Error(
      "Production cần SMTP_HOST, SMTP_FROM, MAIL_ENCRYPTION_KEY >= 32 ký tự và SMTP có TLS.",
    );
  }
}
