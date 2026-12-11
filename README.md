# Kitchen Service

The **kitchen worker** of the Food Delivery microservices project. It listens for new orders, "cooks" them, and hands them off for delivery.

Part of the [food-delivery](https://github.com/ARJ99/food-delivery.git) umbrella repo (attached as a git submodule). See the parent README for the full architecture, setup and event flow.

## What it does

1. Consumes the **`order_created`** event from the `kitchen_queue` (RabbitMQ).
2. Creates a kitchen **ticket** in its own `tickets` table (Neon Postgres via Drizzle ORM) with status `received`.
3. Simulates food preparation (2-second delay).
4. Emits **`order_ready`** to the `rider_queue`, which the rider-service consumes.

It runs as a pure **RabbitMQ microservice** (no HTTP endpoints) — bootstrapped with `NestFactory.createMicroservice` on `Transport.RMQ`.

## Tech

- NestJS (microservices transport: RabbitMQ / amqplib + amqp-connection-manager)
- Drizzle ORM + Neon Postgres (`@neondatabase/serverless`)
- pnpm, Jest, oxlint

## Data model

`tickets` table: `id` (uuid), `orderId`, `customerName`, `item`, `status` (default `received`), `createdAt`.

Schema lives in `src/db/schema.ts`; migrations in `drizzle/`.

## Setup

```bash
pnpm install
```

Create a `.env` file:

```env
DATABASE_URL=postgresql://<user>:<password>@<host>/<dbname>?sslmode=require
```

Requirements: a RabbitMQ broker running at `amqp://localhost:5672` (see the parent repo's `docker-compose.yaml`).

## Migrations

```bash
pnpm run db:gen    # generate migration from schema changes
pnpm run db:mig    # apply migrations
```

## Run

```bash
pnpm run start:dev    # watch mode
pnpm run start:prod   # production
```

The service logs `Kitchen service is listening on kitchen_queue` when ready.

## Tests

```bash
pnpm run test
pnpm run test:e2e
pnpm run test:cov
```

## Event contracts

| Direction | Event | Queue | Payload |
|---|---|---|---|
| Consumes | `order_created` | `kitchen_queue` | `{ orderId, customerName, item, quantity }` |
| Emits | `order_ready` | `rider_queue` | `{ orderId, customerName, item }` |
