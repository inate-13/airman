import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';

@Injectable()
export class AuthService {
    constructor(private prisma: PrismaService, private jwtService: JwtService) { }

    private async hashPassword(password: string) {
        return bcrypt.hash(password, 10);
    }

    private async comparePassword(password: string, hash: string) {
        return bcrypt.compare(password, hash);
    }


    async bootstrap(dto: {
        tenantName: string;
        email: string;
        password: string;
    }) {
        const hashed = await this.hashPassword(dto.password);

        const tenant = await this.prisma.tenant.create({
            data: {
                name: dto.tenantName,
            },
        });

        const admin = await this.prisma.user.create({
            data: {
                email: dto.email,
                passwordHash: hashed,
                role: 'ADMIN',
                approved: true,
                tenantId: tenant.id,
            },
        });


    }


    private async generateTokens(user: any) {
        const payload = {
            sub: user.id,
            role: user.role,
            tenantId: user.tenantId,
        };

        const accessToken = await this.jwtService.signAsync(payload, {
            secret: process.env.JWT_ACCESS_SECRET,
            expiresIn: process.env.JWT_ACCESS_EXPIRY as any,
        });

        const refreshToken = await this.jwtService.signAsync(payload, {
            secret: process.env.JWT_REFRESH_SECRET,
            expiresIn: process.env.JWT_REFRESH_EXPIRY as any,
        });

        const hashedRefresh = await bcrypt.hash(refreshToken, 10);

        await this.prisma.refreshToken.create({
            data: {
                hashedToken: hashedRefresh,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                userId: user.id,
            },
        });

        return {
            accessToken,
            refreshToken,
        };
    }




    async login(dto: {
  email: string;
  password: string;
  tenantId: string;
}) {
  const user = await this.prisma.user.findFirst({
    where: {
      email: dto.email,
      tenantId: dto.tenantId,
    },
  });

  if (!user) {
    throw new Error('Invalid credentials');
  }

  if (!user.approved) {
    throw new Error('User not approved');
  }

  const isMatch = await this.comparePassword(
    dto.password,
    user.passwordHash,
  );

  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  return this.generateTokens(user);
}


async refresh(refreshToken: string) {
  const payload: any = this.jwtService.verify(refreshToken, {
    secret: process.env.JWT_REFRESH_SECRET,
  });

  const storedTokens = await this.prisma.refreshToken.findMany({
    where: { userId: payload.sub },
  });

  const matched = await Promise.any(
    storedTokens.map(async (token) => {
      const isMatch = await bcrypt.compare(
        refreshToken,
        token.hashedToken,
      );
      return isMatch ? token : null;
    }),
  ).catch(() => null);

  if (!matched) {
    throw new Error('Invalid refresh token');
  }

  // delete old token
  await this.prisma.refreshToken.delete({
    where: { id: matched.id },
  });

  const user = await this.prisma.user.findUnique({
    where: { id: payload.sub },
  });

  return this.generateTokens(user);
}


}