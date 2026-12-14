import { Request, Response, NextFunction } from 'express';
import { RegistrationService } from '../services/registration.service';
import { AppError, ApiResponse } from '../middleware/error.middleware';
import { createRegistrationSchema, updateRegistrationSchema } from '../utils/validators';

const registrationService = new RegistrationService();

export const getAllRegistrations = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const registrations = await registrationService.getAll();
    const response: ApiResponse = {
      success: true,
      data: registrations,
      message: 'Registrations retrieved successfully',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const getRegistrationById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      throw new AppError(400, 'Invalid registration ID');
    }

    const registration = await registrationService.getById(id);
    const response: ApiResponse = {
      success: true,
      data: registration,
      message: 'Registration retrieved successfully',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const createRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = createRegistrationSchema.parse(req.body);
    const registration = await registrationService.create(validatedData);
    const response: ApiResponse = {
      success: true,
      data: registration,
      message: 'Registration created successfully',
    };
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

export const updateRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      throw new AppError(400, 'Invalid registration ID');
    }

    const validatedData = updateRegistrationSchema.parse(req.body);
    const registration = await registrationService.update(id, validatedData);
    const response: ApiResponse = {
      success: true,
      data: registration,
      message: 'Registration updated successfully',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const deleteRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      throw new AppError(400, 'Invalid registration ID');
    }

    await registrationService.delete(id);
    const response: ApiResponse = {
      success: true,
      message: 'Registration deleted successfully',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

