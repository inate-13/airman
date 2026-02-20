import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Learning E2E', () => {
  let app: INestApplication;
  let instructorToken: string;
  let tenantId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    const bootstrap = await request(app.getHttpServer())
      .post('/auth/bootstrap')
      .send({
        tenantName: 'Test School',
        email: 'admin@test.com',
        password: 'Password123',
      });

    tenantId = bootstrap.body.accessToken
      ? JSON.parse(
          Buffer.from(
            bootstrap.body.accessToken.split('.')[1],
            'base64',
          ).toString(),
        ).tenantId
      : null;

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'Password123',
        tenantId,
      });

    instructorToken = login.body.accessToken;
  });

  it('should create course', async () => {
    const res = await request(app.getHttpServer())
      .post('/learning/courses')
      .set('Authorization', `Bearer ${instructorToken}`)
      .send({
        title: 'Aviation 101',
        description: 'Basics',
      });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Aviation 101');
  });
});