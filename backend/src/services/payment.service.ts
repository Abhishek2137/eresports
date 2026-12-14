import { Prisma, PrismaClient, Payment } from '@prisma/client';
import QRCode from 'qrcode';
import path from 'path';
import fs from 'fs';
import { env } from '../config/env';
import { prisma } from '../config/database';
import { AppError } from '../middleware/error.middleware';
import { RegistrationService } from './registration.service';

export class PaymentService {
  private registrationService: RegistrationService;

  constructor(private db: PrismaClient = prisma) {
    this.registrationService = new RegistrationService(db);
  }

  async create(data: {
    orderId: string;
    amount: number;
    teamName: string;
    registrationId: number;
  }): Promise<Payment> {
    // Verify registration exists
    const registration = await this.db.registration.findUnique({
      where: { id: data.registrationId },
    });

    if (!registration) {
      throw new AppError(404, 'Registration not found');
    }

    // Check if payment already exists for this order
    const existing = await this.db.payment.findUnique({
      where: { orderId: data.orderId },
    });

    if (existing) {
      throw new AppError(400, 'Payment order already exists');
    }

    // Generate UPI payment string
    const upiId = env.UPI_ID || 'your-upi-id@upi';
    const upiString = `upi://pay?pa=${upiId}&pn=EESports&am=${data.amount}&cu=INR&tn=Registration%20${data.orderId}`;

    // Generate QR code
    const qrCodeDataUrl = await QRCode.toDataURL(upiString, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 300,
    });

    // Save QR code to file
    const qrFileName = `qr-${data.orderId}-${Date.now()}.png`;
    const qrFilePath = path.join(env.UPLOAD_DIR, qrFileName);
    
    // Convert data URL to buffer and save
    const base64Data = qrCodeDataUrl.replace(/^data:image\/png;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    fs.writeFileSync(qrFilePath, buffer);

    const qrCodeUrl = `/uploads/${qrFileName}`;

    // Create payment record
    const payment = await this.db.payment.create({
      data: {
        registrationId: data.registrationId,
        orderId: data.orderId,
        amount: data.amount,
        status: 'Pending',
        upiId: upiId,
        qrCodeUrl: qrCodeUrl,
      },
    });

    return payment;
  }

  async getStatus(paymentId: number): Promise<Payment> {
    const payment = await this.db.payment.findUnique({
      where: { id: paymentId },
      include: {
        registration: {
          select: {
            id: true,
            teamName: true,
            tournamentId: true,
          },
        },
      },
    });

    if (!payment) {
      throw new AppError(404, 'Payment not found');
    }

    return payment;
  }

  async verify(data: {
    paymentId: string;
    orderId: string;
  }): Promise<Payment> {
    // Find payment by order ID or payment ID
    const payment = await this.db.payment.findFirst({
      where: {
        OR: [
          { orderId: data.orderId },
          { paymentId: data.paymentId },
        ],
      },
      include: {
        registration: true,
      },
    });

    if (!payment) {
      throw new AppError(404, 'Payment not found');
    }

    if (payment.status === 'Paid') {
      return payment;
    }

    // Update payment status
    const updatedPayment = await this.db.payment.update({
      where: { id: payment.id },
      data: {
        status: 'Paid',
        verifiedAt: new Date(),
        paymentId: data.paymentId || payment.paymentId,
      },
    });

    // Update registration payment status
    await this.registrationService.updatePaymentStatus(
      payment.registrationId,
      'Paid'
    );

    return updatedPayment;
  }

  async getAll(): Promise<Prisma.PaymentGetPayload<{
    include: {
      registration: {
        select: {
          id: true;
          teamName: true;
          email: true;
          contactNumber: true;
          tournament: {
            select: {
              id: true;
              name: true;
            };
          };
        };
      };
    };
  }>[]> {
    return this.db.payment.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        registration: {
          select: {
            id: true,
            teamName: true,
            email: true,
            contactNumber: true,
            tournament: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }
}

