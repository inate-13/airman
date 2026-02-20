# Airman Multi-Tenant LMS

## Architecture

- NestJS (Backend)
- Prisma + PostgreSQL
- JWT Auth + Refresh Tokens
- Multi-Tenant Isolation
- Background Jobs (Booking Auto-Expire)
- Audit Logging
- In-Memory Caching
- Dockerized Setup

---

## Features Implemented

### Authentication
- JWT Access + Refresh Tokens
- Role-Based Access Control

### Multi-Tenancy
- Strict tenant isolation at service layer

### Learning Module
- Course creation
- Module & Lesson support
- Quiz attempt tracking

### Scheduling Module
- Instructor availability
- Booking system
- Background auto-expiry workflow

### System Capabilities
- Audit logging
- In-memory caching
- Rate limiting
- Swagger API docs

---

## Run with Docker

```bash
docker compose up --build