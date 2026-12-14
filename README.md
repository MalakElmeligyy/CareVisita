# CareVista – Clinic Appointment Management System

CareVista is a React web portal backed by four Spring Boot microservices, an API Gateway, Eureka discovery, and MySQL. The implementation follows `docs/SRS3.pdf` (SRS v1.3) and `docs/API_CONTRACTS.md`.

## Services and ports

| Component | Port |
|---|---:|
| React + Vite frontend | 5173 |
| API Gateway (only frontend API entry point) | 8080 |
| Eureka dashboard | 8761 |
| Users Service | 8081 |
| Doctors Service | 8082 |
| Appointments Service | 8083 |
| Billing Service | 8084 |
| MySQL | 3306 |

The gateway routes `/api/auth/**` and `/api/users/**` to Users, doctor/specialization/review/vacation endpoints to Doctors, appointment endpoints to Appointments, and invoice/payment endpoints to Billing. All services register with Eureka. Each functional microservice owns a separate schema.

## Run the complete application (recommended)

Requirements: Docker Desktop with Docker Compose enabled. From the project root:

1. Copy `.env.example` to `.env`. Change the local database, JWT, internal-service, and admin passwords before sharing the project.
2. Run `docker compose up --build`.
3. Open the website at `http://localhost:5173`.
4. Open Eureka at `http://localhost:8761` and verify that the gateway and four services register.

The first MySQL initialization creates the four databases. Hibernate creates/updates each service's tables. If you change the database initialization script after the MySQL volume has already been created, remove the volume only if you are willing to erase local data: `docker compose down -v`.

## Development login

The Users Service seeds an initial administrator only when the configured admin email does not already exist. Defaults for local development are `admin@carevista.local` / `Admin123!`; override them with `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`. Change these immediately for any shared or deployed environment. Patients can register from the website. Admins create doctor login accounts and professional profiles from the Admin → Doctors page.

## Local development without Docker

Use Java 17, Maven 3.9+, MySQL 8, and Node 22+. Create the four schemas from `database/init.sql`, set `SEED_ADMIN=true` if you want the local admin account, set the same `JWT_SECRET` and `INTERNAL_SERVICE_KEY` for every relevant backend service, and set each service's `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`. Start Eureka first, then Users, Doctors, Billing, Appointments, API Gateway, and finally the frontend (`npm ci`, `npm run dev`). The frontend must use `VITE_API_BASE_URL=http://localhost:8080/api`; it must not call microservices directly.

## Important implementation notes

- Java 17 is the common backend baseline. The service builds have been aligned on Spring Boot 3.5.7 / Spring Cloud 2025.0.0 to keep Gateway and Eureka compatibility consistent.
- JWT claims are `userId` and `role`; all services use the same UTF-8 signing secret.
- Appointments calls Users and Doctors for validation and Billing for invoices/payments. Doctors calls Appointments for confirmed-appointment conflict checks and review eligibility. Internal calls use `X-Internal-Service-Key`.
- Online payment is simulated only; no real payment provider is contacted. Billing supports a test-only `simulateFailure` flag on its internal request.
- Do not expose the local development credentials or internal-service key outside local development.

## Team responsibilities

| Member | Responsibility |
|---|---|
| Member 1 | Billing Service + Frontend |
| Member 2 | Doctors Service + API Gateway |
| Member 3 | Appointments Service |
| Member 4 | Users Service |
