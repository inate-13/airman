import { Injectable } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

@Injectable()
export class LearningService {
    constructor(private prisma: PrismaService) { }

    async createCourse(user: any, dto: any) {
        return this.prisma.course.create({
            data: {
                title: dto.title,
                description: dto.description,
                tenantId: user.tenantId,
            },
        });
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
