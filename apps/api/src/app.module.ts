import { DashboardModule } from "./modules/dashboard/dashboard.module";
import { StaffModule } from './modules/staff/staff.module';
import { AssignmentsModule } from './modules/assignments/assignments.module';
import { IncidentsModule } from './modules/incidents/incidents.module';
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { validateEnv } from "./config/env.validation";
import { PrismaModule } from "./infrastructure/prisma/prisma.module";
import { MailModule } from "./infrastructure/mail/mail.module";
import { HealthModule } from "./modules/health/health.module";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { BuildingsModule } from "./modules/buildings/buildings.module";
import { IncidentCategoriesModule } from "./modules/incident-categories/incident-categories.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";

// Module gốc lắp ráp cấu hình, hạ tầng và các phân hệ nghiệp vụ API
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    PrismaModule,
    MailModule,
    HealthModule,
    DashboardModule,
    AuthModule,
    UsersModule,
    BuildingsModule,
    IncidentCategoriesModule,
    IncidentsModule,
    StaffModule,
    AssignmentsModule,
    NotificationsModule,
  ],
})
export class AppModule {}
