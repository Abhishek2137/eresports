import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../middleware/error.middleware';
import { env } from '../config/env';

export const uploadFile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.file) {
      const response: ApiResponse = {
        success: false,
        error: 'No file uploaded',
      };
      res.status(400).json(response);
      return;
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    const response: ApiResponse = {
      success: true,
      data: {
        url: fileUrl,
        filename: req.file.filename,
        size: req.file.size,
      },
      message: 'File uploaded successfully',
    };
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

