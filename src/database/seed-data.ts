export interface SeedLeadInput {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  vehicleInterest: string;
  message: string;
  createdAt: Date;
  activities: Array<{
    id: string;
    description: string;
    createdAt: Date;
  }>;
}

export const INITIAL_LEADS_SEED: SeedLeadInput[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    customerName: 'Emma Thompson',
    customerEmail: 'emma.thompson@example.com',
    customerPhone: '+44 7700 900123',
    vehicleInterest: '2026 Volvo XC60 Recharge',
    message: 'Interested in booking a weekend test drive and monthly PCP finance quotes.',
    createdAt: new Date('2026-11-26T09:15:00.000Z'),
    activities: [
      {
        id: '22222222-2222-4222-8222-222222222101',
        description: 'Called customer and left voicemail with available Saturday slots.',
        createdAt: new Date('2026-11-26T10:05:00.000Z'),
      },
      {
        id: '22222222-2222-4222-8222-222222222102',
        description: 'Emailed PCP finance illustration and brochure.',
        createdAt: new Date('2026-11-26T14:30:00.000Z'),
      },
    ],
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    customerName: 'Liam Patel',
    customerEmail: 'liam.patel@example.com',
    customerPhone: '+44 7700 900456',
    vehicleInterest: '2025 BMW i4 eDrive40',
    message: 'Looking for part-exchange valuation on my 2022 BMW 320d and delivery lead time.',
    createdAt: new Date('2026-11-27T11:40:00.000Z'),
    activities: [
      {
        id: '22222222-2222-4222-8222-222222222201',
        description: 'Requested registration and mileage via SMS for part-exchange appraisal.',
        createdAt: new Date('2026-11-27T13:10:00.000Z'),
      },
    ],
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    customerName: 'Sophia Chen',
    customerEmail: 'sophia.chen@example.com',
    customerPhone: '+44 7700 900789',
    vehicleInterest: '2026 Hyundai IONIQ 5 N Line',
    message: 'Checking showroom stock availability in Cyber Grey and home charger bundle offers.',
    createdAt: new Date('2026-11-28T08:05:00.000Z'),
    activities: [],
  },
];
