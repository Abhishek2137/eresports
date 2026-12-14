import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { ApiResponse } from '../middleware/error.middleware';
import { contactMessageSchema } from '../utils/validators';
import { EmailService } from '../services/email.service';

const emailService = new EmailService();

export const createContactMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = contactMessageSchema.parse(req.body);

    const message = await prisma.contactMessage.create({
      data: validatedData,
    });

    // Send email notification (stub)
    await emailService.sendContactNotification(
      validatedData.name,
      validatedData.email,
      validatedData.message
    );

    const response: ApiResponse = {
      success: true,
      data: message,
      message: 'Contact message sent successfully',
    };
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

