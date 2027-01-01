# CloudOps Manager

A web application to manage cloud infrastructure: projects, servers, applications, monitoring, alert rules and incidents.

## Stack

- Frontend: Next.js, React, TypeScript, Tailwind CSS
- Backend: NestJS, Prisma, JWT authentication
- Database: PostgreSQL

## Run with Docker

Only Docker with Compose is needed (no local Node.js or PostgreSQL).

```bash
cp .env.example .env      # then change the passwords and the secret
docker compose up --build
```

- Application: http://localhost:3002
- API documentation: http://localhost:3001/api/docs
- Alert emails (Mailpit): http://localhost:8025

Stop with `docker compose down`. Add `-v` to also delete the database.

## Requirements

- Node.js 22 or later
- PostgreSQL running locally on port 5432

## Installation

Create an empty PostgreSQL database named `cloudops`, then install both applications:

```bash
cd cloudops-backend
npm install
cp .env.example .env
cd ../cloudops-frontend
npm install
cp .env.example .env.local
```

## Configuration

Edit `cloudops-backend/.env`:

| Variable | Description |
|---|---|
| `PORT` | Backend port, `3001` by default |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Long random secret used to sign tokens |
| `JWT_EXPIRES_IN` | Session duration, `1h` by default |
| `FRONTEND_URL` | Exact address of the frontend, `http://localhost:3002` |
| `SEED_ADMIN_EMAIL` | Email of the first administrator |
| `SEED_ADMIN_PASSWORD` | Password of the first administrator |
| `SEED_DEMO` | `true` to add demo users and data |
| `SEED_DEMO_PASSWORD` | Password of the demo users |

In `cloudops-frontend/.env.local`, `NEXT_PUBLIC_API_URL` must point to the backend, `http://localhost:3001` by default.

## Database

```bash
cd cloudops-backend
npm run db:migrate
npm run db:seed
```

## Run

Backend, in a first terminal:

```bash
cd cloudops-backend
npm run start:dev
```

Frontend, in a second terminal:

```bash
cd cloudops-frontend
npm run dev
```
or  from root :
```bash
npm run setup
npm run db:migrate
npm run db:seed
npm run dev
```
- Application: http://localhost:3002
- API documentation: http://localhost:3001/api/docs
- Health check: http://localhost:3001/health

## Roles

| Feature | Admin | DevOps | Viewer |
|---|---|---|---|
| Dashboard and monitoring | Yes | Yes | Yes |
| Manage users and roles | Yes | No | No |
| Projects, teams, environments | Manage | Manage | Read |
| Servers and applications | Manage | Manage | Read |
| Alert rules | Manage | Manage | No access |
| Incidents | Handle and comment | Handle and comment | Read |
| Metric simulation | Yes | Yes | No |
| Audit trail | Yes | No | No |
| Own profile and password | Yes | Yes | Yes |

With `SEED_DEMO=true`, the demo accounts are `devops@example.com` and `viewer@example.com`. The administrator uses `SEED_ADMIN_EMAIL`.

## Alerts and simulation

Each new CPU or RAM reading is compared with the enabled alert rules. A breach opens an incident, and no duplicate is created for the same server and rule until it is resolved.

To try it, add a server in a DEV or STAGING environment, then select Simulate on the Infrastructure page. Simulations stop when the backend restarts.

## Tests

```bash
cd cloudops-backend
npm test
```

## Known limitations

- Metrics come from simulation or from `POST /metrics`; no agent collects them from real servers.
- Storage and network usage are not monitored.
- An incident holds a single comment.
- The chatbot returns predefined answers.
- The General, Notifications, two-factor and session timeout settings are not saved.
