import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Lead } from '../leads/entities/lead.entity';
import { ActivitiesService } from './activities.service';
import { Activity } from './entities/activity.entity';

describe('ActivitiesService', () => {
  let service: ActivitiesService;
  const mockLeadsRepo = {
    findOne: jest.fn(),
  };
  const mockActivitiesRepo = {
    create: jest.fn(),
    save: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ActivitiesService,
        { provide: getRepositoryToken(Lead), useValue: mockLeadsRepo },
        { provide: getRepositoryToken(Activity), useValue: mockActivitiesRepo },
      ],
    }).compile();

    service = module.get<ActivitiesService>(ActivitiesService);
  });

  it('createForLead persists and returns activity when lead exists', async () => {
    const leadId = '11111111-1111-4111-8111-111111111101';
    const createdAt = new Date('2026-11-28T09:00:00.000Z');
    const createdEntity = {
      id: '22222222-2222-4222-8222-222222222999',
      leadId,
      description: 'Called customer',
      createdAt,
    };

    mockLeadsRepo.findOne.mockResolvedValue({ id: leadId });
    mockActivitiesRepo.create.mockReturnValue({ leadId, description: 'Called customer' });
    mockActivitiesRepo.save.mockResolvedValue(createdEntity);

    const result = await service.createForLead(leadId, { description: 'Called customer' });

    expect(mockLeadsRepo.findOne).toHaveBeenCalledWith({ where: { id: leadId } });
    expect(mockActivitiesRepo.create).toHaveBeenCalledWith({
      leadId,
      description: 'Called customer',
    });
    expect(result).toEqual(createdEntity);
  });

  it('createForLead throws NotFoundException when lead does not exist', async () => {
    const missingId = '99999999-9999-4999-8999-999999999999';
    mockLeadsRepo.findOne.mockResolvedValue(null);

    await expect(
      service.createForLead(missingId, { description: 'Called customer' }),
    ).rejects.toThrow(NotFoundException);
    expect(mockActivitiesRepo.save).not.toHaveBeenCalled();
  });
});
