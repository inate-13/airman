import { Module } from '@nestjs/common';
import { SchedulingController } from './scheduling.controller';
import { SchedulingService } from './scheduling.service';
import { BookingJob } from './booking.job';

@Module({
  controllers: [SchedulingController],
  providers: [SchedulingService, BookingJob],
})
export class SchedulingModule {}
