
# CareVista

A web-based clinic appointment management system that connects patients, doctors, and administrators.

## Project Overview

CareVista allows patients to find doctors, book and manage appointments, make payments, and submit reviews.

Doctors can manage their working schedules, vacations, appointments, and profiles.

Administrators can manage users, doctors, specializations, appointments, and billing operations.

## Technologies

### Frontend
- React

### Backend
- Java 17
- Spring Boot
- Spring Cloud Gateway
- Spring Security
- REST APIs

### Database
- MySQL 8

### Tools
- IntelliJ IDEA
- Git and GitHub
- Postman

## Architecture

CareVista follows a microservices architecture.

- API Gateway
- Users Service
- Doctors Service
- Appointments Service
- Billing Service

Each microservice manages its own database.

## Team Responsibilities

| Member | Responsibility |
|---|---|
| Member 1 | Billing Service + Frontend |
| Member 2 | Doctors Service + API Gateway |
| Member 3 | Appointments Service |
| Member 4 | Users Service |

## Repository Structure

```text
CareVista/
├── frontend/
├── backend/
│   ├── api-gateway/
│   ├── users-service/
│   ├── doctors-service/
│   ├── appointments-service/
│   └── billing-service/
├── database/
├── docs/
└── README.md
```

## Development Workflow

1. Create a feature branch from `develop`.
2. Implement your assigned feature.
3. Commit and push your changes.
4. Open a Pull Request into `develop`.
5. Review and test changes before merging.

## Project Status

Under Development.
