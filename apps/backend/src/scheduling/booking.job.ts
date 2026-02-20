import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
 import { BookingStatus } from '@prisma/client';
@Injectable()
export class BookingJob {
  constructor(private prisma: PrismaService) {}

@Cron('*/1 * * * *')
async expirePendingBookings() {
  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);

  const expired = await this.prisma.booking.updateMany({
    where: {
      status: BookingStatus.PENDING,
      createdAt: {
        lt: fifteenMinutesAgo,
      },
    },
    data: {
      status: BookingStatus.EXPIRED,
    },
  });

  if (expired.count > 0) {
    console.log(`Expired ${expired.count} bookings`);
  }
}
}