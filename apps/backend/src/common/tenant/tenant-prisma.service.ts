import { PrismaService } from '../../../prisma/prisma.service';

export class TenantPrisma {
  constructor(
    private prisma: PrismaService,
    private tenantId: string,
  ) {}

  course() {
    return {
      findMany: (args: any = {}) =>
        this.prisma.course.findMany({
          ...args,
          where: {
            ...args.where,
            tenantId: this.tenantId,
          },
        }),

      create: (args: any) =>
        this.prisma.course.create({
          ...args,
          data: {
            ...args.data,
            tenantId: this.tenantId,
          },
        }),
    };
  }

  booking() {
    return {
      findMany: (args: any = {}) =>
        this.prisma.booking.findMany({
          ...args,
          where: {
            ...args.where,
            tenantId: this.tenantId,
          },
        }),
    };
  }
}