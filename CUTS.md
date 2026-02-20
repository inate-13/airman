Scope Adjustments Due to Time Constraints

The following items were intentionally simplified:

Tenant isolation implemented at service layer instead of Prisma middleware.

In-memory cache used instead of Redis.

Background jobs implemented with Nest scheduler instead of queue system.

Minimal frontend focused on functionality, not UI polish.

 
Limited automated test coverage.

These decisions prioritize correctness and clarity over infrastructure complexity.