import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { HealthResponseDto } from './dto/health-response.dto';

@ApiTags('Health')
@Controller('api/v1/health')
export class HealthController {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Service and PostgreSQL readiness check' })
  @ApiOkResponse({ description: 'Service and PostgreSQL are healthy', type: HealthResponseDto })
  @ApiServiceUnavailableResponse({
    description: 'PostgreSQL connection check failed',
    type: HealthResponseDto,
  })
  async check(): Promise<HealthResponseDto> {
    const timestamp = new Date().toISOString();
    try {
      await this.dataSource.query('SELECT 1');
      return {
        status: 'ok',
        database: 'up',
        timestamp,
      };
    } catch {
      throw new ServiceUnavailableException({
        status: 'error',
        database: 'down',
        timestamp,
        error: 'Service Unavailable',
        message: 'PostgreSQL readiness check failed',
      });
    }
  }
}
