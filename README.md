# Sales Lead Management Tool (Scenario C)

Backend REST API for **Scenario C: The Sales Lead Management Tool** (Domain: **Demand**), implemented with **NestJS**, **TypeScript**, **TypeORM**, **PostgreSQL**, **Swagger (OpenAPI 3.0)**, and **Pino**.
See [docs/system-design.md](docs/system-design.md) for the full architectural design, data model, and assumptions.

## Features

- **Lead Inbox (`GET /api/v1/leads`)**: Lists incoming dealership website leads ordered newest-first (`created_at DESC`) without joining child activities.
- **Lead Details View (`GET /api/v1/leads/:id`)**: Validates the lead UUID, returns full customer and vehicle-interest details, and includes follow-up activities sorted chronologically (`created_at ASC`).
- **Activity Logging (`POST /api/v1/leads/:id/activities`)**: Validates the lead UUID and payload (`class-validator`), verifies the lead exists (`404` if missing), and persists a new follow-up activity (`201 Created`).
- **Readiness Probe (`GET /api/v1/health`)**: Executes `SELECT 1` against PostgreSQL and reports `200 OK` (`up`) or `503 Service Unavailable` (`down`).
- **Interactive API Contract (`/docs`)**: Auto-generated OpenAPI 3.0 specification and Swagger UI at `/docs` (JSON spec at `/docs-json`).
- **Observability & Pipeline**:
  - Propagates or generates `X-Request-Id` on every request and response.
  - Emits structured Pino JSON logs (`requestId`, `method`, `path`, `statusCode`, `durationMs`) to stdout while omitting PII (customer email/phone and request bodies).
  - Enforces strict DTO validation (`whitelist`, `forbidNonWhitelisted`, `transform`) and formats errors uniformly via `AllExceptionsFilter`.
- **Database Migrations & Seeding**: Automatically runs TypeORM migrations on startup and seeds 3 realistic automotive retail leads on first boot when `SEED_ON_BOOT=true`.

---

## Prerequisites

- **Node.js** >= 20 (tested on Node 24) and **npm** >= 10
- **PostgreSQL** 16+ (or **Docker** + **Docker Compose**)

---

## Quick Start

### Option 1: Docker Compose (API + PostgreSQL)

```bash
docker compose up --build
```

Once healthy:

- Swagger UI: <http://localhost:3000/docs>
- OpenAPI JSON: <http://localhost:3000/docs-json>
- Health check: <http://localhost:3000/api/v1/health>

### Option 2: Local Development (PostgreSQL in Docker, NestJS locally)

1. Copy environment variables:

```bash
cp .env.example .env
```

2. Install dependencies:

```bash
npm install
```

3. Start PostgreSQL:

```bash
docker compose up -d postgres
```

4. Run the API in watch mode (migrations and initial seed run automatically on boot):

```bash
npm run start:dev
```

To run migrations or seed manually:

```bash
npm run migration:run
npm run seed
```

---

## Testing & Verification

```bash
# Typecheck and production build
npm run build
# Lint check
npm run lint
# Unit tests (services, health controller, exception filter, request context middleware)
npm test
# HTTP end-to-end tests (Supertest against NestJS pipeline, Swagger, validation, and error handling)
npm run test:e2e
```

---

## cURL Examples

List all incoming leads (Lead Inbox):

```bash
curl -s http://localhost:3000/api/v1/leads | jq
```

Fetch lead details with chronological follow-up activities:

```bash
curl -s http://localhost:3000/api/v1/leads/11111111-1111-4111-8111-111111111101 | jq
```

Log a new follow-up activity:

```bash
curl -s -X POST http://localhost:3000/api/v1/leads/11111111-1111-4111-8111-111111111103/activities \
  -H "Content-Type: application/json" \
  -d '{"description": "Called customer"}' | jq
```

Check service & PostgreSQL readiness:

```bash
curl -s http://localhost:3000/api/v1/health | jq
```

---

## Project Structure

```text
src/
  activities/         # POST /api/v1/leads/:id/activities controller, service, DTOs, entity
  common/             # Pino JSON logger, X-Request-Id middleware, global exception filter
  config/             # TypeORM PostgreSQL configuration factory
  database/           # TypeORM DataSource, initial SQL migration, idempotent seed helper & CLI
  health/             # GET /api/v1/health PostgreSQL readiness probe
  leads/              # GET /api/v1/leads and GET /api/v1/leads/:id controller, service, DTOs, entity
  app.module.ts       # Root NestJS module wiring Config, TypeORM, middleware, and feature modules
  app.setup.ts        # Shared ValidationPipe, AllExceptionsFilter, and Swagger setup
  main.ts             # Application entrypoint
test/
  app.e2e-spec.ts     # Supertest integration suite covering full HTTP pipeline and OpenAPI contract
```

---

## AI Collaboration Narrative

- **Design-First Guidance:** Before writing application code, the architecture, data model, endpoint contracts, and non-functional assumptions (single-salesperson scope, chronological `createdAt ASC` activity order, PII-free request logging, and Swagger UI stubbing) were captured in [docs/system-design.md](docs/system-design.md). The AI agent was directed to follow that exact specification rather than inventing unrequested scope (such as authentication or lead status workflows).
- **Structured Implementation:** The agent scaffolded the NestJS modules (`LeadsModule`, `ActivitiesModule`, `HealthModule`), TypeORM entities and migration (`leads` and `activities` with indexes on `leads(created_at)` and `activities(lead_id, created_at)`), shared `configureApp` pipeline (`ValidationPipe`, `AllExceptionsFilter`, Swagger `/docs`), Pino JSON logger, and idempotent seeding.
- **Verification & Ownership:** Every generated layer was reviewed for correctness and edge cases—such as trimming whitespace-only activity descriptions before `@IsNotEmpty()` validation, propagating/generating `X-Request-Id`, omitting customer email/phone from HTTP request logs, and deduplicating seed insertion logic into a shared helper (`src/database/seed-helper.ts`). Automated verification was run across `npm run build`, `npm run lint`, unit tests (`npm test`), and Supertest HTTP integration tests (`npm run test:e2e`).
