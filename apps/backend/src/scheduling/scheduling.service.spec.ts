import { Test, TestingModule } from '@nestjs/testing';

import { SchedulingService } from './scheduling.service';
import { AuditService } from 'src/audit/audit.service';

describe('SchedulingService - Conflict Detection', () => {
  let service: SchedulingService;
  let prismaMock: any;
  let auditMock:any;

  beforeEach(() => {
    prismaMock = {
      booking: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
      },
    };

    service = new SchedulingService(prismaMock,auditMock );
  });

  it('should approve booking when no conflict exists', async () => {
    prismaMock.booking.findUnique.mockResolvedValue({
      id: 'booking1',
      startTime: new Date('2026-02-25T10:00:00Z'),
      endTime: new Date('2026-02-25T11:00:00Z'),
    });

    prismaMock.booking.findFirst.mockResolvedValue(null);

    prismaMock.booking.update.mockResolvedValue({
      id: 'booking1',
      status: 'APPROVED',
    });

    const result = await service.approveBooking(
      { role: 'ADMIN' },
      {
        bookingId: 'booking1',
        instructorId: 'instructor1',
      },
    );

    expect(result.status).toBe('APPROVED');
  });

  it('should throw error when conflict exists', async () => {
    prismaMock.booking.findUnique.mockResolvedValue({
      id: 'booking1',
      startTime: new Date('2026-02-25T10:00:00Z'),
      endTime: new Date('2026-02-25T11:00:00Z'),
    });

    prismaMock.booking.findFirst.mockResolvedValue({
      id: 'existingBooking',
    });

    await expect(
      service.approveBooking(
        { role: 'ADMIN' },
        {
          bookingId: 'booking1',
          instructorId: 'instructor1',
        },
      ),
    ).rejects.toThrow('Instructor already booked');
  });
});
