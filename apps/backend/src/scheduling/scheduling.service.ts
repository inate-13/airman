import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from 'src/audit/audit.service';
// import { PrismaService } from 'prisma/prisma.service';

@Injectable()
export class SchedulingService {
  constructor(private prisma: PrismaService,private audit: AuditService,) {}

  async createAvailability(user: any, dto: any) {
    if (user.role !== 'INSTRUCTOR') {
      throw new Error('Only instructors can set availability');
    }

    return this.prisma.instructorAvailability.create({
      data: {
        instructorId: user.sub,
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
      },
    });
  }

  async createBookingRequest(user: any, dto: any) {
    if (user.role !== 'STUDENT') {
      throw new Error('Only students can create booking');
    }

    const booking = await this.prisma.booking.create({
      data: {
        studentId: user.sub,
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
        status: 'REQUESTED',
        tenantId: user.tenantId,
      },
    });

  }

    async createCourse(user: any, dto: any) {
  const course = await this.prisma.course.create({
    data: {
      title: dto.title,
      description: dto.description,
      tenantId: user.tenantId,
    },
  });

  await this.audit.log({
    action: 'CREATE',
    entity: 'Course',
    entityId: course.id,
    userId: user.userId || user.sub,
    tenantId: user.tenantId,
    metadata: { title: course.title },
  });

  return course;
}
  

  async approveBooking(user: any, dto: any) {
    if (user.role !== 'ADMIN') {
      throw new Error('Only admin can approve booking');
    }

    const booking = await this.prisma.booking.findUnique({
      where: { id: dto.bookingId },
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    // 🔥 CONFLICT CHECK
    const conflict = await this.prisma.booking.findFirst({
      where: {
        instructorId: dto.instructorId,
        status: 'APPROVED',
        startTime: {
          lt: booking.endTime,
        },
        endTime: {
          gt: booking.startTime,
        },
      },
    });

    if (conflict) {
      throw new Error('Instructor already booked for this time');
    }

    return this.prisma.booking.update({
      where: { id: dto.bookingId },
      data: {
        instructorId: dto.instructorId,
        status: 'APPROVED',
      },
    });
  }

  async listBookings(user: any, query: any) {
    const start = new Date(query.start);
    const end = new Date(query.end);

    return this.prisma.booking.findMany({
      where: {
        tenantId: user.tenantId,
        startTime: {
          gte: start,
        },
        endTime: {
          lte: end,
        },
      },
      orderBy: { startTime: 'asc' },
    });
  }
}
