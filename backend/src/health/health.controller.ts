import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiOkResponse, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('System')
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOkResponse({ description: 'Returns API and database connectivity status.' })
  @ApiServiceUnavailableResponse({ description: 'Database connectivity check failed.' })
  async getHealth(): Promise<{
    data: { status: 'ok'; database: 'connected'; timestamp: string };
  }> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        data: {
          status: 'ok',
          database: 'connected',
          timestamp: new Date().toISOString(),
        },
      };
    } catch {
      throw new ServiceUnavailableException('Database connection is unavailable.');
    }
  }
}
