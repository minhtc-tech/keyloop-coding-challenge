import { Repository } from 'typeorm';
import { Activity } from '../activities/entities/activity.entity';
import { Lead } from '../leads/entities/lead.entity';
import { INITIAL_LEADS_SEED } from './seed-data';

/**
 * Inserts pre-seeded leads and activities if the leads table is currently empty.
 * Returns the number of inserted leads.
 */
export async function seedInitialLeadsIfEmpty(
  leadsRepository: Repository<Lead>,
  activitiesRepository: Repository<Activity>,
): Promise<number> {
  const existingCount = await leadsRepository.count();
  if (existingCount > 0) {
    return 0;
  }

  for (const leadSeed of INITIAL_LEADS_SEED) {
    const lead = leadsRepository.create({
      id: leadSeed.id,
      customerName: leadSeed.customerName,
      customerEmail: leadSeed.customerEmail,
      customerPhone: leadSeed.customerPhone,
      vehicleInterest: leadSeed.vehicleInterest,
      message: leadSeed.message,
      createdAt: leadSeed.createdAt,
    });
    await leadsRepository.save(lead);

    if (leadSeed.activities.length > 0) {
      const activities = leadSeed.activities.map((activitySeed) =>
        activitiesRepository.create({
          id: activitySeed.id,
          leadId: lead.id,
          description: activitySeed.description,
          createdAt: activitySeed.createdAt,
        }),
      );
      await activitiesRepository.save(activities);
    }
  }

  return INITIAL_LEADS_SEED.length;
}
