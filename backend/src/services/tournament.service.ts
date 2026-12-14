import { PrismaClient, Tournament } from '@prisma/client';
import { prisma } from '../config/database';
import { AppError } from '../middleware/error.middleware';

export class TournamentService {
  constructor(private db: PrismaClient = prisma) {}

  async getAll(): Promise<Tournament[]> {
    return this.db.tournament.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async getById(id: number): Promise<Tournament> {
    const tournament = await this.db.tournament.findUnique({
      where: { id },
    });

    if (!tournament) {
      throw new AppError(404, 'Tournament not found');
    }

    return tournament;
  }

  async create(data: {
    name: string;
    date: Date;
    time: string;
    location: string;
    prizePool: string;
    registrationFee: number;
    maxTeams?: number;
    status?: string;
    posterUrl?: string | null;
    description?: string | null;
    rules?: string | null;
  }): Promise<Tournament> {
    return this.db.tournament.create({
      data: {
        name: data.name,
        date: data.date,
        time: data.time,
        location: data.location,
        prizePool: data.prizePool,
        registrationFee: data.registrationFee,
        maxTeams: data.maxTeams || 64,
        status: data.status || 'Registration Open',
        posterUrl: data.posterUrl,
        description: data.description,
        rules: data.rules,
      },
    });
  }

  async update(
    id: number,
    data: {
      name?: string;
      date?: Date;
      time?: string;
      location?: string;
      prizePool?: string;
      registrationFee?: number;
      maxTeams?: number;
      status?: string;
      posterUrl?: string | null;
      description?: string | null;
      rules?: string | null;
    }
  ): Promise<Tournament> {
    // Check if tournament exists
    await this.getById(id);

    return this.db.tournament.update({
      where: { id },
      data,
    });
  }

  async delete(id: number): Promise<void> {
    // Check if tournament exists
    await this.getById(id);

    await this.db.tournament.delete({
      where: { id },
    });
  }
}

