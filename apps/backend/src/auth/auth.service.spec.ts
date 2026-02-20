import { AuthService } from './auth.service';

describe('AuthService - Login', () => {
  let service: AuthService;
  let prismaMock: any;
  let jwtMock: any;

  beforeEach(() => {
    prismaMock = {
      user: {
        findFirst: jest.fn(),
      },
      refreshToken: {
        create: jest.fn(),
      },
    };

    jwtMock = {
      signAsync: jest.fn().mockResolvedValue('token'),
    };

    service = new AuthService(prismaMock, jwtMock);
  });

  it('should throw if user not found', async () => {
    prismaMock.user.findFirst.mockResolvedValue(null);

    await expect(
      service.login({
        email: 'wrong@test.com',
        password: '123',
        tenantId: 't1',
      }),
    ).rejects.toThrow();
  });
});
