import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { Public } from '../../common/decorators/auth.decorators';

@ApiTags('Health')
@Public()
@Controller('health')
export class HealthController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}
  @Get()
  liveness() { return { status: 'ok', service: 'aptcare-api' }; }

  @Get('ready')
  @ApiResponse({ status: 503, description: 'Database chưa sẵn sàng.' })
  async readiness() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', database: 'connected' };
    } catch { throw new ServiceUnavailableException('Database chưa sẵn sàng.'); }
  }
}
