import { Request, Response, NextFunction } from 'express';
import { PaymentService } from '../services/payment.service';
import { AppError, ApiResponse } from '../middleware/error.middleware';
import { createPaymentSchema, verifyPaymentSchema } from '../utils/validators';
import { prisma } from '../config/database';

const paymentService = new PaymentService();

export const createPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = createPaymentSchema.parse(req.body);

    // Find registration by order ID or team name
    const registration = await prisma.registration.findFirst({
      where: {
        OR: [
          { orderId: validatedData.orderId },
          { teamName: validatedData.teamName },
        ],
      },
    });

    if (!registration) {
      throw new AppError(404, 'Registration not found');
    }

    const payment = await paymentService.create({
      orderId: validatedData.orderId,
      amount: validatedData.amount,
      teamName: validatedData.teamName,
      registrationId: registration.id,
    });

    const response: ApiResponse = {
      success: true,
      data: {
        paymentId: payment.id,
        orderId: payment.orderId,
        amount: payment.amount,
        qrCodeUrl: payment.qrCodeUrl,
        upiId: payment.upiId,
        status: payment.status,
      },
      message: 'Payment order created successfully',
    };
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

export const getPaymentStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      throw new AppError(400, 'Invalid payment ID');
    }

    const payment = await paymentService.getStatus(id);
    const response: ApiResponse = {
      success: true,
      data: {
        id: payment.id,
        orderId: payment.orderId,
        amount: payment.amount,
        status: payment.status,
        qrCodeUrl: payment.qrCodeUrl,
        upiId: payment.upiId,
        verifiedAt: payment.verifiedAt,
      },
      message: 'Payment status retrieved successfully',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = verifyPaymentSchema.parse(req.body);
    const payment = await paymentService.verify(validatedData);
    const response: ApiResponse = {
      success: true,
      data: payment,
      message: 'Payment verified successfully',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const exportPayments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const payments = await paymentService.getAll();

    // Generate CSV
    const headers = [
      'Payment ID',
      'Order ID',
      'Team Name',
      'Tournament',
      'Amount',
      'Status',
      'UPI ID',
      'Verified At',
      'Created At',
    ];

    const rows = payments.map((payment) => [
      payment.id.toString(),
      payment.orderId,
      payment.registration.teamName,
      payment.registration.tournament.name,
      payment.amount.toString(),
      payment.status,
      payment.upiId || '',
      payment.verifiedAt?.toISOString() || '',
      payment.createdAt.toISOString(),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="payments-${new Date().toISOString().split('T')[0]}.csv"`
    );
    res.send(csvContent);
  } catch (error) {
    next(error);
  }
};

