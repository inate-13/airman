plan.md
Implementation Plan
Phase 1 – Core Setup

Initialize NestJS backend

Configure Prisma with PostgreSQL

Setup Docker Compose (backend + database)

Implement JWT authentication

Add role-based access control

Phase 2 – Core Features

Implement multi-tenant data model

Build Learning module (courses, lessons, quiz attempts)

Build Scheduling module (availability, bookings)

Enforce tenant isolation at service layer

Add background job for booking expiration

Phase 3 – System Improvements

Add audit logging for state-changing operations

Add in-memory caching for read-heavy endpoints

Add Swagger documentation

Add minimal frontend to demonstrate flow

Finalization

Verify tenant isolation

Verify role restrictions

Verify background job behavior

Test Docker setup

Clean up README and documentation