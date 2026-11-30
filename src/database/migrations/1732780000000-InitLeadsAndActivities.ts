import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitLeadsAndActivities1732780000000 implements MigrationInterface {
  name = 'InitLeadsAndActivities1732780000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "leads" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "customer_name" character varying(150) NOT NULL,
        "customer_email" character varying(255) NOT NULL,
        "customer_phone" character varying(50) NOT NULL,
        "vehicle_interest" character varying(200) NOT NULL,
        "message" text NOT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_leads_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_leads_created_at" ON "leads" ("created_at")
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "activities" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "lead_id" uuid NOT NULL,
        "description" character varying(1000) NOT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_activities_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_activities_lead_id" FOREIGN KEY ("lead_id")
          REFERENCES "leads"("id") ON DELETE CASCADE ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_activities_lead_id_created_at"
      ON "activities" ("lead_id", "created_at")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_activities_lead_id_created_at"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "activities"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_leads_created_at"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "leads"`);
  }
}
