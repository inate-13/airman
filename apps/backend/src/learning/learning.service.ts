import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import * as cacheManager from 'cache-manager';
import { PrismaService } from 'prisma/prisma.service';
import { AuditService } from 'src/audit/audit.service';

@Injectable()
export class LearningService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    @Inject(CACHE_MANAGER) private cache: cacheManager.Cache,
  ) { }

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
    await this.cache.del(`courses:${user.tenantId}:all`);

    return course;
  }

  async getCourses(user: any, search?: string) {
    const cacheKey = `courses:${user.tenantId}:${search || 'all'}`;

    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const courses = await this.prisma.course.findMany({
      where: {
        tenantId: user.tenantId,
        title: search ? { contains: search } : undefined,
      },
    });

    await this.cache.set(cacheKey, courses);

    return courses;
  }
  async listCourses(user: any, query: any) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    return this.prisma.course.findMany({
      where: {
        tenantId: user.tenantId,
        title: {
          contains: query.search || '',
          mode: 'insensitive',
        },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }

  async attemptQuiz(user: any, lessonId: string, answers: any) {
    const questions = await this.prisma.question.findMany({
      where: { lessonId },
    });

    let score = 0;
    const incorrect: string[] = [];

    for (const question of questions) {
      if (answers[question.id] === question.correctAnswer) {
        score++;
      } else {
        incorrect.push(question.id);
      }
    }

    await this.prisma.quizAttempt.create({
      data: {
        userId: user.sub,
        lessonId,
        score,
        answers,
      },
    });

    return {
      score,
      total: questions.length,
      incorrect,
    };
  }

  async createModule(user: any, dto: any) {
    return this.prisma.module.create({
      data: {
        title: dto.title,
        courseId: dto.courseId,
      },
    });
  }

  async createLesson(user: any, dto: any) {
    return this.prisma.lesson.create({
      data: {
        title: dto.title,
        content: dto.content,
        type: dto.type,
        moduleId: dto.moduleId,
      },
    });
  }

  async addQuestion(user: any, dto: any) {
    return this.prisma.question.create({
      data: {
        text: dto.text,
        options: dto.options,
        correctAnswer: dto.correctAnswer,
        lessonId: dto.lessonId,
      },
    });
  }
}
