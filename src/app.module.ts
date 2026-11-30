import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ActivitiesModule } from './activities/activities.module';
import { Activity } from './activities/entities/activity.entity';
import { PinoLoggerService } from './common/logger/pino-logger.service';
import { RequestContextMiddleware } from './common/middleware/request-context.middleware';
import { buildDatabaseOptions } from './config/database.config';
import { SeedService } from './database/seed.service';
import { HealthModule } from './health/health.module';
import { Lead } from './leads/entities/lead.entity';
import { LeadsModule } from './leads/leads.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: buildDatabaseOptions,
    }),
    TypeOrmModule.forFeature([Lead, Activity]),
    LeadsModule,
    ActivitiesModule,
    HealthModule,
  ],
  providers: [PinoLoggerService, SeedService],
  exports: [PinoLoggerService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestContextMiddleware).forRoutes('*');
  }
}
