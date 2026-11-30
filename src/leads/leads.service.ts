import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Activity } from '../activities/entities/activity.entity';
import { LeadDetailDto } from './dto/lead-detail.dto';
import { LeadSummaryDto } from './dto/lead-summary.dto';
import { Lead } from './entities/lead.entity';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead)
    private readonly leadsRepository: Repository<Lead>,
    @InjectRepository(Activity)
    private readonly activitiesRepository: Repository<Activity>,
  ) {}

  /**
   * Lists incoming website leads newest-first without joining child activities.
   */
  async findAll(): Promise<LeadSummaryDto[]> {
    const leads = await this.leadsRepository.find({
      order: { createdAt: 'DESC' },
    });

    return leads.map((lead) => this.toSummaryDto(lead));
  }

  /**
   * Returns full lead details along with follow-up activities sorted chronologically (oldest-first).
   */
  async findOne(id: string): Promise<LeadDetailDto> {
    const lead = await this.leadsRepository.findOne({ where: { id } });
    if (!lead) {
      throw new NotFoundException(`Lead with id "${id}" not found`);
    }

    const activities = await this.activitiesRepository.find({
      where: { leadId: id },
      order: { createdAt: 'ASC' },
    });

    return {
      ...this.toSummaryDto(lead),
      activities: activities.map((activity) => ({
        id: activity.id,
        leadId: activity.leadId,
        description: activity.description,
        createdAt: activity.createdAt,
      })),
    };
  }

  private toSummaryDto(lead: Lead): LeadSummaryDto {
    return {
      id: lead.id,
      customerName: lead.customerName,
      customerEmail: lead.customerEmail,
      customerPhone: lead.customerPhone,
      vehicleInterest: lead.vehicleInterest,
      message: lead.message,
      createdAt: lead.createdAt,
    };
  }
}
