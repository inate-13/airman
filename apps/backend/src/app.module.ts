import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { JwtStrategy } from './auth/jwt.strategy/jwt.strategy';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth/auth.service';
import { AuthController } from './auth/auth.controller';
import { LearningModule } from './learning/learning.module';
import { SchedulingModule } from './scheduling/scheduling.module';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PassportModule,
        PrismaModule,
    JwtModule.register({}),
    LearningModule,
    SchedulingModule,
  ],
  providers: [AuthService, JwtStrategy],
  controllers: [AuthController],
})



export class AppModule { }
