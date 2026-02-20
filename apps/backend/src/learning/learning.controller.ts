import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
// import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from 'src/auth/roles.decorator';
import { RolesGuard } from 'src/auth/roles.guard';
import { LearningService } from './learning.service';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';


@ApiTags('Learning')
@ApiBearerAuth()
@Controller('learning')
export class LearningController {
  constructor(private readonly learningService: LearningService) {}

  @Post('courses')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTRUCTOR')
  createCourse(@Req() req, @Body() body) {
    return this.learningService.createCourse(req.user, body);
  }

  @Get('courses')
  @UseGuards(JwtAuthGuard)
  listCourses(@Req() req, @Query() query) {
    return this.learningService.listCourses(req.user, query);
  }

  @Post('modules')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTRUCTOR')
  createModule(@Req() req, @Body() body) {
    return this.learningService.createModule(req.user, body);
  }

  @Post('lessons')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTRUCTOR')
  createLesson(@Req() req, @Body() body) {
    return this.learningService.createLesson(req.user, body);
  }

  @Post('questions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTRUCTOR')
  addQuestion(@Req() req, @Body() body) {
    return this.learningService.addQuestion(req.user, body);
  }
  @Post('quiz/:lessonId/attempt')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STUDENT')
  attemptQuiz(@Req() req, @Param('lessonId') lessonId, @Body() body) {
    return this.learningService.attemptQuiz(req.user, lessonId, body.answers);
  }
}
