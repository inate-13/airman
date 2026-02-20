import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
// import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from 'src/auth/roles.decorator';
import { RolesGuard } from 'src/auth/roles.guard';
import { SchedulingService } from './scheduling.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';


@ApiTags('scheduling')
@ApiBearerAuth()
@Controller('scheduling')
export class SchedulingController {
  constructor(private readonly schedulingService: SchedulingService) {}

  @Post('availability')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTRUCTOR')
  createAvailability(@Req() req, @Body() body) {
    return this.schedulingService.createAvailability(req.user, body);
  }

  @Post('bookings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STUDENT')
  createBooking(@Req() req, @Body() body: CreateBookingDto) {
    return this.schedulingService.createBookingRequest(req.user, body);
  }

  @Post('bookings/approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  approveBooking(@Req() req, @Body() body) {
    return this.schedulingService.approveBooking(req.user, body);
  }

  @Get('bookings')
  @UseGuards(JwtAuthGuard)
  listBookings(@Req() req, @Query() query) {
    return this.schedulingService.listBookings(req.user, query);
  }
}
