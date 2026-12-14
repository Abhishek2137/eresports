import { PrismaClient, Registration } from '@prisma/client';
import { prisma } from '../config/database';
import { AppError } from '../middleware/error.middleware';

export class RegistrationService {
  constructor(private db: PrismaClient = prisma) {}

  async getAll(): Promise<Registration[]> {
    return this.db.registration.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        tournament: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async getById(id: number): Promise<Registration> {
    const registration = await this.db.registration.findUnique({
      where: { id },
      include: {
        tournament: true,
      },
    });

    if (!registration) {
      throw new AppError(404, 'Registration not found');
    }

    return registration;
  }

  async create(data: {
    tournamentId: number;
    teamName: string;
    captainName: string;
    player1: string;
    player2: string;
    player3: string;
    player4: string;
    player5?: string | null;
    contactNumber: string;
    email: string;
    amount: number;
    paymentStatus?: string;
    paymentId?: string | null;
    orderId?: string | null;
  }): Promise<Registration> {
    // Verify tournament exists
    const tournament = await this.db.tournament.findUnique({
      where: { id: data.tournamentId },
    });

    if (!tournament) {
      throw new AppError(404, 'Tournament not found');
    }

    // Check if tournament is full
    if (tournament.teamsRegistered >= tournament.maxTeams) {
      throw new AppError(400, 'Tournament is full');
    }

    // Check if team name already registered for this tournament
    const existing = await this.db.registration.findFirst({
      where: {
        tournamentId: data.tournamentId,
        teamName: data.teamName,
      },
    });

    if (existing) {
      throw new AppError(400, 'Team name already registered for this tournament');
    }

    return this.db.registration.create({
      data,
    });
  }

  async update(
    id: number,
    data: {
      teamName?: string;
      captainName?: string;
      player1?: string;
      player2?: string;
      player3?: string;
      player4?: string;
      player5?: string | null;
      contactNumber?: string;
      email?: string;
      amount?: number;
      paymentStatus?: string;
      paymentId?: string | null;
    }
  ): Promise<Registration> {
    // Check if registration exists
    await this.getById(id);

    return this.db.registration.update({
      where: { id },
      data,
    });
  }

  async delete(id: number): Promise<void> {
    // Check if registration exists
    await this.getById(id);

    await this.db.registration.delete({
      where: { id },
    });
  }

  async updatePaymentStatus(
    registrationId: number,
    paymentStatus: string
  ): Promise<Registration> {
    const registration = await this.db.registration.update({
      where: { id: registrationId },
      data: { paymentStatus },
    });

    // If payment is successful, increment tournament teams registered
    if (paymentStatus === 'Paid') {
      await this.db.tournament.update({
        where: { id: registration.tournamentId },
        data: {
          teamsRegistered: {
            increment: 1,
          },
        },
      });
    }

    return registration;
  }
}

