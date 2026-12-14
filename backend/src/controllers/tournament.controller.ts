import { Request, Response, NextFunction } from 'express';
import { TournamentService } from '../services/tournament.service';
import { AppError, ApiResponse } from '../middleware/error.middleware';
import { createTournamentSchema, updateTournamentSchema } from '../utils/validators';

const tournamentService = new TournamentService();

export const getAllTournaments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const tournaments = await tournamentService.getAll();
    const response: ApiResponse = {
      success: true,
      data: tournaments,
      message: 'Tournaments retrieved successfully',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const getTournamentById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      throw new AppError(400, 'Invalid tournament ID');
    }

    const tournament = await tournamentService.getById(id);
    const response: ApiResponse = {
      success: true,
      data: tournament,
      message: 'Tournament retrieved successfully',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const createTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = createTournamentSchema.parse(req.body);
    const tournament = await tournamentService.create({
      ...validatedData,
      date: new Date(validatedData.date),
    });
    const response: ApiResponse = {
      success: true,
      data: tournament,
      message: 'Tournament created successfully',
    };
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

export const updateTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      throw new AppError(400, 'Invalid tournament ID');
    }

    const validatedData = updateTournamentSchema.parse(req.body);
    const updateData: any = { ...validatedData };
    if (validatedData.date) {
      updateData.date = new Date(validatedData.date);
    }

    const tournament = await tournamentService.update(id, updateData);
    const response: ApiResponse = {
      success: true,
      data: tournament,
      message: 'Tournament updated successfully',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const deleteTournament = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      throw new AppError(400, 'Invalid tournament ID');
    }

    await tournamentService.delete(id);
    const response: ApiResponse = {
      success: true,
      message: 'Tournament deleted successfully',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

