import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import { logger } from './utils/logger';
import { errorHandler } from './middleware/error.middleware';

// Routes
import tournamentRoutes from './routes/tournament.routes';
import registrationRoutes from './routes/registration.routes';
import paymentRoutes from './routes/payment.routes';
import uploadRoutes from './routes/upload.routes';
import adminRoutes from './routes/admin.routes';
import { createContactMessage } from './controllers/contact.controller';
import { authenticate } from './middleware/auth.middleware';
import { exportPayments } from './controllers/payment.controller';

const app = express();

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});

app.use(limiter);

// Middleware
app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined'));

// Serve static files from uploads directory
app.use('/uploads', express.static(env.UPLOAD_DIR));

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: env.NODE_ENV,
    },
    message: 'Server is healthy',
  });
});

// API Routes
app.use('/tournaments', tournamentRoutes);
app.use('/registrations', registrationRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/upload', uploadRoutes);
app.use('/admin', adminRoutes);
app.post('/contact', createContactMessage);

// Payment export route (frontend expects /api/payments/export)
app.get('/api/payments/export', authenticate, exportPayments);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
const PORT = env.PORT;

app.listen(PORT, () => {
  logger.info(`🚀 Server running on http://localhost:${PORT}`);
  logger.info(`📁 Upload directory: ${env.UPLOAD_DIR}`);
  logger.info(`🌍 Environment: ${env.NODE_ENV}`);
  logger.info(`🔗 Frontend URL: ${env.FRONTEND_URL}`);
});

export default app;

