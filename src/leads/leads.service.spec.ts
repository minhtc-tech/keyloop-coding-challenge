import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Activity } from '../activities/entities/activity.entity';
import { Lead } from './entities/lead.entity';
import { LeadsService } from './leads.service';

describe('LeadsService', () => {
  let service: LeadsService;
  const mockLeadsRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
  };
  const mockActivitiesRepo = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LeadsService,
        { provide: getRepositoryToken(Lead), useValue: mockLeadsRepo },
        { provide: getRepositoryToken(Activity), useValue: mockActivitiesRepo },
      ],
    }).compile();

    service = module.get<LeadsService>(LeadsService);
  });

  it('findAll returns leads ordered newest-first without child activities', async () => {
    const newer = {
      id: '11111111-1111-4111-8111-111111111102',
      customerName: 'Liam Patel',
      customerEmail: 'liam@example.com',
      customerPhone: '+44 7700 900456',
      vehicleInterest: '2025 BMW i4',
      message: 'Part-exchange quote?',
      createdAt: new Date('2026-11-27T11:40:00.000Z'),
    };
    mockLeadsRepo.find.mockResolvedValue([newer]);

    const result = await service.findAll();

    expect(mockLeadsRepo.find).toHaveBeenCalledWith({ order: { createdAt: 'DESC' } });
    expect(mockActivitiesRepo.find).not.toHaveBeenCalled();
    expect(result).toEqual([newer]);
  });

  it('findOne returns full lead details with chronological activities (oldest-first)', async () => {
    const leadId = '11111111-1111-4111-8111-111111111101';
    const lead = {
      id: leadId,
      customerName: 'Emma Thompson',
      customerEmail: 'emma@example.com',
      customerPhone: '+44 7700 900123',
      vehicleInterest: '2026 Volvo XC60',
      message: 'Test drive request',
      createdAt: new Date('2026-11-26T09:15:00.000Z'),
    };
    const activities = [
      {
        id: '22222222-2222-4222-8222-222222222101',
        leadId,
        description: 'Called customer',
        createdAt: new Date('2026-11-26T10:05:00.000Z'),
      },
      {
        id: '22222222-2222-4222-8222-222222222102',
        leadId,
        description: 'Sent brochure',
        createdAt: new Date('2026-11-26T14:30:00.000Z'),
      },
    ];

    mockLeadsRepo.findOne.mockResolvedValue(lead);
    mockActivitiesRepo.find.mockResolvedValue(activities);

    const result = await service.findOne(leadId);

    expect(mockLeadsRepo.findOne).toHaveBeenCalledWith({ where: { id: leadId } });
    expect(mockActivitiesRepo.find).toHaveBeenCalledWith({
      where: { leadId },
      order: { createdAt: 'ASC' },
    });
    expect(result).toEqual({ ...lead, activities });
  });

  it('findOne throws NotFoundException when lead does not exist', async () => {
    const missingId = '99999999-9999-4999-8999-999999999999';
    mockLeadsRepo.findOne.mockResolvedValue(null);

    await expect(service.findOne(missingId)).rejects.toThrow(NotFoundException);
    expect(mockActivitiesRepo.find).not.toHaveBeenCalled();
  });
});
