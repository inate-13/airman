import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../prisma/prisma.service';

describe('Scheduling E2E', () => {
    let app: INestApplication;
    let prisma: PrismaService;
    let adminToken: string;
    let studentToken: string;
    let instructorId: string;

    beforeAll(async () => {
        const moduleFixture: TestingModule =
            await Test.createTestingModule({
                imports: [AppModule],
            }).compile();

        app = moduleFixture.createNestApplication();
        prisma = moduleFixture.get(PrismaService);

        await app.init();

        // Bootstrap tenant + admin
        const res = await request(app.getHttpServer())
            .post('/auth/bootstrap')
            .send({
                tenantName: 'Test School',
                email: 'admin@test.com',
                password: 'Password123',
            });

        adminToken = res.body.accessToken;

        const adminUser = await prisma.user.findFirst({
            where: { email: 'admin@test.com' },
        });

        if (!adminUser) {
            throw new Error('Admin user not found after bootstrap');
        }

        // Create instructor
        const instructor = await prisma.user.create({
            data: {
                email: 'inst@test.com',
                passwordHash: adminUser.passwordHash,
                role: 'INSTRUCTOR',
                approved: true,
                tenantId: adminUser.tenantId,
            },
        });

        instructorId = instructor.id;

        // Create student
        const student = await prisma.user.create({
            data: {
                email: 'student@test.com',
                passwordHash: adminUser.passwordHash,
                role: 'STUDENT',
                approved: true,
                tenantId: adminUser.tenantId,
            },
        });

        // Login student
        const loginRes = await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email: 'student@test.com',
                password: 'Password123',
                tenantId: adminUser.tenantId,
            });

        studentToken = loginRes.body.accessToken;
    });

    it('should create booking and approve without conflict', async () => {
        // Create booking
        const bookingRes = await request(app.getHttpServer())
            .post('/scheduling/bookings')
            .set('Authorization', `Bearer ${studentToken}`)
            .send({
                startTime: '2026-02-25T10:00:00.000Z',
                endTime: '2026-02-25T11:00:00.000Z',
            });

        expect(bookingRes.status).toBe(201);

        const bookingId = bookingRes.body.id;

        // Approve booking
        const approveRes = await request(app.getHttpServer())
            .post('/scheduling/bookings/approve')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                bookingId,
                instructorId,
            });

        expect(approveRes.status).toBe(201);
        expect(approveRes.body.status).toBe('APPROVED');
    });

    afterAll(async () => {
        await prisma.$disconnect();
        await app.close();
    });
});