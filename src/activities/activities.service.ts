import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead } from '../leads/entities/lead.entity';
import { ActivityResponseDto } from './dto/activity-response.dto';
import { CreateActivityDto } from './dto/create-activity.dto';
import { Activity } from './entities/activity.entity';

@Injectable()
export class ActivitiesService {
  constructor(
    @InjectRepository(Lead)
    private readonly leadsRepository: Repository<Lead>,
    @InjectRepository(Activity)
    private readonly activitiesRepository: Repository<Activity>,
  ) {}

  async createForLead(leadId: string, dto: CreateActivityDto): Promise<ActivityResponseDto> {
    const lead = await this.leadsRepository.findOne({ where: { id: leadId } });
    if (!lead) {
      throw new NotFoundException(`Lead with id "${leadId}" not found`);
    }

    const activity = this.activitiesRepository.create({
      leadId,
      description: dto.description,
    });
    const saved = await this.activitiesRepository.save(activity);

    return {
      id: saved.id,
      leadId: saved.leadId,
      description: saved.description,
      createdAt: saved.createdAt,
    };
  }
}
