hat Worked Well

Modular backend structure (Auth, Learning, Scheduling, Audit).

Clear tenant isolation using tenantId enforcement.

Booking lifecycle successfully automated via scheduler.

Audit logging integrated without affecting core logic.

Docker setup provides reproducible local environment.

Challenges Faced

Prisma relation validation required proper bidirectional setup.

Enum typing in TypeScript required strict enum usage.

Docker database host configuration required careful adjustment.

Lessons Learned

Define multi-tenancy enforcement strategy early.

Keep tenant context derived from authentication layer.

Avoid over-engineering under time constraints.

Focus on stability before adding enhancements.