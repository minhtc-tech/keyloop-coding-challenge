import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Activity } from '../activities/entities/activity.entity';
import { Lead } from '../leads/entities/lead.entity';
import { InitLeadsAndActivities1732780000000 } from '../database/migrations/1732780000000-InitLeadsAndActivities';

export const buildDatabaseOptions = (configService: ConfigService): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: configService.get<string>('DB_HOST', 'localhost'),
  port: configService.get<number>('DB_PORT', 5432),
  username: configService.get<string>('DB_USERNAME', 'postgres'),
  password: configService.get<string>('DB_PASSWORD', 'postgres'),
  database: configService.get<string>('DB_NAME', 'sales_leads'),
  entities: [Lead, Activity],
  migrations: [InitLeadsAndActivities1732780000000],
  migrationsRun: true,
  synchronize: configService.get<string>('DB_SYNCHRONIZE', 'false') === 'true',
  logging: configService.get<string>('DB_LOGGING', 'false') === 'true',
});
