import { Module } from "@nestjs/common";
import { PrivateImageService } from "./private-image.service";

// Cung cấp kho ảnh riêng tư, không công khai thư mục qua static server.
@Module({ providers: [PrivateImageService], exports: [PrivateImageService] })
export class StorageModule {}
