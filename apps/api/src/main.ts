import "reflect-metadata";
import { ValidationPipe, VersioningType } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { PrismaExceptionFilter } from "./common/filters/prisma-exception.filter";

// Khởi tạo ứng dụng NestJS với tiền tố /api/v1, bảo mật và Swagger
async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useBodyParser("json", { limit: "1mb" });
  const config = app.get(ConfigService);
  app.use(helmet());
  app.setGlobalPrefix("api");
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: "1" });
  app.enableCors({
    origin: config.getOrThrow<string>("CORS_ORIGIN"),
    credentials: true,
  });
  app.use(
    (_req: unknown, res: import("express").Response, next: () => void) => {
      res.setHeader("Cache-Control", "no-store");
      next();
    },
  );
  app.useGlobalFilters(new PrismaExceptionFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.enableShutdownHooks();
  if (config.get<string>("NODE_ENV") !== "production") {
    const options = new DocumentBuilder()
      .setTitle("AptCare AI API")
      .setDescription("API quản lý và điều phối sự cố chung cư.")
      .setVersion("0.1.0")
      .addCookieAuth("aptcare_session")
      .build();
    SwaggerModule.setup(
      "api/docs",
      app,
      SwaggerModule.createDocument(app, options),
    );
  }
  await app.listen(
    config.getOrThrow<number>("PORT"),
    config.getOrThrow<string>("HOST"),
  );
}
bootstrap().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
