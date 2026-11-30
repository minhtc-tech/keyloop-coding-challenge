import { randomUUID } from 'crypto';
import { INestApplication, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getDataSourceToken, getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { ActivitiesController } from '../src/activities/activities.controller';
import { ActivitiesService } from '../src/activities/activities.service';
import { Activity } from '../src/activities/entities/activity.entity';
import { configureApp } from '../src/app.setup';
import { PinoLoggerService } from '../src/common/logger/pino-logger.service';
import { RequestContextMiddleware } from '../src/common/middleware/request-context.middleware';
import { INITIAL_LEADS_SEED } from '../src/database/seed-data';
import { HealthController } from '../src/health/health.controller';
import { Lead } from '../src/leads/entities/lead.entity';
import { LeadsController } from '../src/leads/leads.controller';
import { LeadsService } from '../src/leads/leads.service';

interface InMemoryStore {
  leads: Lead[];
  activities: Activity[];
  dbHealthy: boolean;
}

function createInitialStore(): InMemoryStore {
  const leads: Lead[] = [];
  const activities: Activity[] = [];

  for (const seedLead of INITIAL_LEADS_SEED) {
    const lead = new Lead();
    lead.id = seedLead.id;
    lead.customerName = seedLead.customerName;
    lead.customerEmail = seedLead.customerEmail;
    lead.customerPhone = seedLead.customerPhone;
    lead.vehicleInterest = seedLead.vehicleInterest;
    lead.message = seedLead.message;
    lead.createdAt = new Date(seedLead.createdAt);
    leads.push(lead);

    for (const seedActivity of seedLead.activities) {
      const activity = new Activity();
      activity.id = seedActivity.id;
      activity.leadId = seedLead.id;
      activity.description = seedActivity.description;
      activity.createdAt = new Date(seedActivity.createdAt);
      activities.push(activity);
    }
  }

  return { leads, activities, dbHealthy: true };
}

@Module({
  controllers: [LeadsController, ActivitiesController, HealthController],
  providers: [
    LeadsService,
    ActivitiesService,
    PinoLoggerService,
    { provide: getRepositoryToken(Lead), useValue: {} },
    { provide: getRepositoryToken(Activity), useValue: {} },
    { provide: getDataSourceToken(), useValue: {} },
  ],
})
class TestHttpModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestContextMiddleware).forRoutes('*');
  }
}

describe('Sales Lead Management API (e2e)', () => {
  let app: INestApplication | undefined;
  let store: InMemoryStore;

  beforeEach(async () => {
    store = createInitialStore();

    const leadsRepositoryMock = {
      find: async (options?: { order?: { createdAt?: 'ASC' | 'DESC' } }) => {
        const direction = options?.order?.createdAt === 'ASC' ? 1 : -1;
        return [...store.leads].sort(
          (a, b) => (a.createdAt.getTime() - b.createdAt.getTime()) * direction,
        );
      },
      findOne: async (options: { where: { id: string } }) => {
        return store.leads.find((lead) => lead.id === options.where.id) ?? null;
      },
    };

    const activitiesRepositoryMock = {
      find: async (options: {
        where: { leadId: string };
        order?: { createdAt?: 'ASC' | 'DESC' };
      }) => {
        const direction = options?.order?.createdAt === 'DESC' ? -1 : 1;
        return store.activities
          .filter((activity) => activity.leadId === options.where.leadId)
          .sort((a, b) => (a.createdAt.getTime() - b.createdAt.getTime()) * direction);
      },
      create: (input: Partial<Activity>) => {
        const entity = new Activity();
        entity.id = input.id ?? randomUUID();
        entity.leadId = input.leadId!;
        entity.description = input.description!;
        entity.createdAt = input.createdAt ?? new Date();
        return entity;
      },
      save: async (entity: Activity) => {
        store.activities.push(entity);
        return entity;
      },
    };

    const dataSourceMock = {
      query: async () => {
        if (!store.dbHealthy) {
          throw new Error('PostgreSQL unavailable');
        }
        return [{ '?column?': 1 }];
      },
    };

    const logger = new PinoLoggerService('silent');

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TestHttpModule],
    })
      .overrideProvider(PinoLoggerService)
      .useValue(logger)
      .overrideProvider(getRepositoryToken(Lead))
      .useValue(leadsRepositoryMock)
      .overrideProvider(getRepositoryToken(Activity))
      .useValue(activitiesRepositoryMock)
      .overrideProvider(getDataSourceToken())
      .useValue(dataSourceMock)
      .compile();

    app = moduleFixture.createNestApplication();
    configureApp(app, logger);
    await app.init();
  });

  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });

  it('GET /api/v1/health returns 200 when DB is up and 503 when DB is down', async () => {
    const healthyRes = await request(app!.getHttpServer()).get('/api/v1/health').expect(200);
    expect(healthyRes.body).toEqual({
      status: 'ok',
      database: 'up',
      timestamp: expect.any(String),
    });

    store.dbHealthy = false;
    const unhealthyRes = await request(app!.getHttpServer()).get('/api/v1/health').expect(503);
    expect(unhealthyRes.body.statusCode).toBe(503);
  });

  it('GET /api/v1/leads lists leads newest-first and sets X-Request-Id', async () => {
    const res = await request(app!.getHttpServer())
      .get('/api/v1/leads')
      .set('X-Request-Id', 'demo-trace-001')
      .expect(200);

    expect(res.headers['x-request-id']).toBe('demo-trace-001');
    expect(res.body).toHaveLength(3);
    expect(res.body[0].customerName).toBe('Sophia Chen');
    expect(res.body[1].customerName).toBe('Liam Patel');
    expect(res.body[2].customerName).toBe('Emma Thompson');
    expect(res.body[0].activities).toBeUndefined();
  });

  it('GET /api/v1/leads/:id returns full lead details with chronological activities', async () => {
    const leadId = '11111111-1111-4111-8111-111111111101';
    const res = await request(app!.getHttpServer()).get(`/api/v1/leads/${leadId}`).expect(200);

    expect(res.body.id).toBe(leadId);
    expect(res.body.customerName).toBe('Emma Thompson');
    expect(res.body.activities).toHaveLength(2);
    expect(res.body.activities[0].description).toContain('Called customer');
    expect(res.body.activities[1].description).toContain('Emailed PCP finance');
  });

  it('GET /api/v1/leads/:id validates UUID and returns 404 when missing', async () => {
    const badUuidRes = await request(app!.getHttpServer())
      .get('/api/v1/leads/not-a-uuid')
      .expect(400);
    expect(badUuidRes.body.statusCode).toBe(400);
    expect(badUuidRes.body.requestId).toBeTruthy();

    const notFoundRes = await request(app!.getHttpServer())
      .get('/api/v1/leads/99999999-9999-4999-8999-999999999999')
      .expect(404);
    expect(notFoundRes.body.statusCode).toBe(404);
  });

  it('POST /api/v1/leads/:id/activities persists activity and returns it chronologically on GET', async () => {
    const leadId = '11111111-1111-4111-8111-111111111103';

    const createRes = await request(app!.getHttpServer())
      .post(`/api/v1/leads/${leadId}/activities`)
      .send({ description: '  Called customer to confirm showroom stock  ' })
      .expect(201);
    expect(createRes.body).toEqual({
      id: expect.any(String),
      leadId,
      description: 'Called customer to confirm showroom stock',
      createdAt: expect.any(String),
    });

    const detailRes = await request(app!.getHttpServer())
      .get(`/api/v1/leads/${leadId}`)
      .expect(200);
    expect(detailRes.body.activities).toHaveLength(1);
    expect(detailRes.body.activities[0].description).toBe(
      'Called customer to confirm showroom stock',
    );
  });

  it('POST /api/v1/leads/:id/activities rejects invalid payloads and unknown leads', async () => {
    const leadId = '11111111-1111-4111-8111-111111111101';

    await request(app!.getHttpServer())
      .post(`/api/v1/leads/${leadId}/activities`)
      .send({ description: '   ' })
      .expect(400);

    await request(app!.getHttpServer())
      .post(`/api/v1/leads/${leadId}/activities`)
      .send({ description: 'Called customer', unexpectedField: true })
      .expect(400);

    await request(app!.getHttpServer())
      .post('/api/v1/leads/99999999-9999-4999-8999-999999999999/activities')
      .send({ description: 'Called customer' })
      .expect(404);
  });

  it('GET /docs-json exposes the OpenAPI 3.0 specification', async () => {
    const res = await request(app!.getHttpServer()).get('/docs-json').expect(200);

    expect(res.body.openapi).toMatch(/^3\./);
    expect(res.body.paths['/api/v1/leads']).toBeDefined();
    expect(res.body.paths['/api/v1/leads/{id}']).toBeDefined();
    expect(res.body.paths['/api/v1/leads/{id}/activities']).toBeDefined();
    expect(res.body.paths['/api/v1/health']).toBeDefined();
  });
});
