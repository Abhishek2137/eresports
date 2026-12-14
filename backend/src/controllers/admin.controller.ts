import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/database';
import { AppError, ApiResponse } from '../middleware/error.middleware';
import { adminLoginSchema } from '../utils/validators';
import { env } from '../config/env';
import { AuthRequest } from '../middleware/auth.middleware';

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = adminLoginSchema.parse(req.body);

    // Find admin user
    const admin = await prisma.adminUser.findUnique({
      where: { email: validatedData.email },
    });

    if (!admin) {
      throw new AppError(401, 'Invalid credentials');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(
      validatedData.password,
      admin.passwordHash
    );

    if (!isValidPassword) {
      throw new AppError(401, 'Invalid credentials');
    }

    // Update last login
    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLogin: new Date() },
    });

    // Generate JWT token
    const token = jwt.sign(
      { id: admin.id, email: admin.email },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
    );

    const response: ApiResponse = {
      success: true,
      data: {
        token,
        admin: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
        },
      },
      message: 'Login successful',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // In a stateless JWT system, logout is handled client-side
    // Server can return success (client should remove token)
    const response: ApiResponse = {
      success: true,
      message: 'Logout successful',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const getMe = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }

    const admin = await prisma.adminUser.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        lastLogin: true,
      },
    });

    if (!admin) {
      throw new AppError(404, 'Admin user not found');
    }

    const response: ApiResponse = {
      success: true,
      data: admin,
      message: 'Admin info retrieved successfully',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

