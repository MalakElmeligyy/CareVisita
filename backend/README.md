# Backend services

All backend modules target Java 17 and Spring Boot 3.5.7. Spring Cloud 2025.0.0 supplies Eureka and Gateway integration.

- `eureka-server` — service registry, port 8761.
- `api-gateway` — single frontend entry point, port 8080.
- `users-service` — authentication and account management, port 8081.
- `doctors-service` — professional profiles, specializations, availability, vacations, reviews, port 8082.
- `appointments-service` — slot calculation, booking, cancellation, rescheduling, completion, port 8083.
- `billing-service` — invoices, simulated payments, cash payment recording, refunds, port 8084.

Each functional service owns its MySQL schema. Configure the same `JWT_SECRET` and `INTERNAL_SERVICE_KEY` for all services. The frontend should call only the API Gateway.
