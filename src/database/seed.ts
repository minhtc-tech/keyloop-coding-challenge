import 'dotenv/config';
import { Activity } from '../activities/entities/activity.entity';
import { Lead } from '../leads/entities/lead.entity';
import { AppDataSource } from './data-source';
import { seedInitialLeadsIfEmpty } from './seed-helper';

async function runSeed(): Promise<void> {
  await AppDataSource.initialize();
  try {
    const insertedCount = await seedInitialLeadsIfEmpty(
      AppDataSource.getRepository(Lead),
      AppDataSource.getRepository(Activity),
    );
    if (insertedCount === 0) {
      console.log('Leads table already populated; skipping seed.');
    } else {
      console.log(`Successfully seeded ${insertedCount} leads.`);
    }
  } finally {
    await AppDataSource.destroy();
  }
}

runSeed().catch((err) => {
  console.error('Failed to seed database:', err);
  process.exit(1);
});
