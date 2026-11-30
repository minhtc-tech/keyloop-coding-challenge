import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Activity } from '../activities/entities/activity.entity';
import { Lead } from '../leads/entities/lead.entity';
import { seedInitialLeadsIfEmpty } from './seed-helper';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(Lead)
    private readonly leadsRepository: Repository<Lead>,
    @InjectRepository(Activity)
    private readonly activitiesRepository: Repository<Activity>,
    private readonly configService: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const seedOnBoot = this.configService.get<string>('SEED_ON_BOOT', 'true') === 'true';
    if (!seedOnBoot) {
      return;
    }

    const insertedCount = await this.seedIfEmpty();
    if (insertedCount > 0) {
      this.logger.log(`Seeded ${insertedCount} incoming website leads.`);
    }
  }

  async seedIfEmpty(): Promise<number> {
    return seedInitialLeadsIfEmpty(this.leadsRepository, this.activitiesRepository);
  }
}
