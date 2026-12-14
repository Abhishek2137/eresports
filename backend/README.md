# Engineers Esports Backend API

Production-ready Node.js + Express + TypeScript backend for Engineers Esports BGMI Tournament Management Platform.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- PostgreSQL 12+ installed and running
- npm or yarn package manager

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and update the following:
   - `DATABASE_URL`: Your PostgreSQL connection string
   - `JWT_SECRET`: A strong random secret (min 32 characters)
   - `UPI_ID`: Your UPI ID for payments
   - `FRONTEND_URL`: Frontend URL (default: http://localhost:8080)

3. **Set up database:**
   ```bash
   # Generate Prisma Client
   npm run prisma:generate

   # Run migrations
   npm run prisma:migrate

   # Seed database with admin user and sample data
   npm run prisma:seed
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:3000`

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Express middleware
│   ├── routes/          # Route definitions
│   ├── services/        # Business logic
│   ├── utils/           # Utility functions
│   └── app.ts           # Express app setup
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Database seed script
├── uploads/             # Uploaded files directory
└── dist/                # Compiled JavaScript (generated)
```

## 🗄️ Database Schema

The database includes the following tables:
- `tournaments` - Tournament information
- `registrations` - Team registrations
- `payments` - Payment records
- `team_members` - Team member information
- `admin_users` - Admin user accounts
- `contact_messages` - Contact form submissions

## 🔌 API Endpoints

### Tournaments
- `GET /tournaments` - Get all tournaments
- `GET /tournaments/:id` - Get tournament by ID
- `POST /tournaments` - Create tournament (protected)
- `PUT /tournaments/:id` - Update tournament (protected)
- `DELETE /tournaments/:id` - Delete tournament (protected)

### Registrations
- `POST /registrations` - Create registration
- `GET /registrations` - Get all registrations (protected)
- `GET /registrations/:id` - Get registration by ID (protected)
- `PUT /registrations/:id` - Update registration (protected)
- `DELETE /registrations/:id` - Delete registration (protected)

### Payments
- `POST /api/payment/create` - Create payment order
- `GET /api/payment/status/:id` - Get payment status
- `POST /api/payment/verify` - Verify payment manually
- `GET /api/payments/export` - Export payments as CSV (protected)

### File Upload
- `POST /upload` - Upload tournament poster/image (protected)

### Admin
- `POST /admin/login` - Admin login
- `POST /admin/logout` - Admin logout
- `GET /admin/me` - Get current admin info (protected)

### Contact
- `POST /contact` - Submit contact form

### Health
- `GET /health` - Health check endpoint

## 🔐 Authentication

Protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

### Default Admin Credentials (after seeding)
- Email: `admin@esports.com`
- Password: `admin123`

**⚠️ Change the default password in production!**

## 📝 Example API Usage

### 1. Create Tournament (Protected)

```bash
curl -X POST http://localhost:3000/tournaments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "name": "BGMI Championship 2024",
    "date": "2024-12-25",
    "time": "10:00:00",
    "location": "Online",
    "prizePool": "₹50,000",
    "registrationFee": 249,
    "maxTeams": 64,
    "status": "Registration Open",
    "description": "Join the biggest BGMI tournament!",
    "rules": "1. Squad Format\n2. TPP Mode Only"
  }'
```

### 2. Register Team

```bash
curl -X POST http://localhost:3000/registrations \
  -H "Content-Type: application/json" \
  -d '{
    "tournamentId": 1,
    "teamName": "Thunder Wolves",
    "captainName": "John Doe",
    "player1": "Player1",
    "player2": "Player2",
    "player3": "Player3",
    "player4": "Player4",
    "contactNumber": "+91 9876543210",
    "email": "team@example.com",
    "amount": 249
  }'
```

### 3. Create Payment Order

```bash
curl -X POST http://localhost:3000/api/payment/create \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "ORD123456789",
    "amount": 249,
    "teamName": "Thunder Wolves"
  }'
```

Response includes:
- `paymentId`: Payment record ID
- `orderId`: Order identifier
- `qrCodeUrl`: URL to QR code image
- `upiId`: UPI ID for payment
- `status`: Payment status (initially "Pending")

### 4. Verify Payment

```bash
curl -X POST http://localhost:3000/api/payment/verify \
  -H "Content-Type: application/json" \
  -d '{
    "paymentId": "PAY123",
    "orderId": "ORD123456789"
  }'
```

### 5. Upload Tournament Poster

```bash
curl -X POST http://localhost:3000/upload \
  -H "Authorization: Bearer <token>" \
  -F "photo=@/path/to/poster.jpg"
```

## 🧪 Testing

Run tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

## 📦 Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio
- `npm run prisma:seed` - Seed database with sample data
- `npm test` - Run tests

## 🔧 Configuration

### Environment Variables

See `.env.example` for all available environment variables.

### Database Migrations

Create a new migration:
```bash
npm run prisma:migrate
# Enter migration name when prompted
```

Apply migrations in production:
```bash
npx prisma migrate deploy
```

## 📊 Database Management

### Prisma Studio

Open Prisma Studio to view and edit data:
```bash
npm run prisma:studio
```

### Reset Database

⚠️ **Warning: This will delete all data!**

```bash
npx prisma migrate reset
```

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Production Start

```bash
npm start
```

### Environment Setup

Ensure all environment variables are set in your production environment:
- `DATABASE_URL` - Production database connection string
- `JWT_SECRET` - Strong random secret
- `NODE_ENV=production`
- `FRONTEND_URL` - Production frontend URL

### Recommended Hosting

- **Railway**: Easy PostgreSQL + Node.js deployment
- **Heroku**: Classic PaaS with PostgreSQL addon
- **AWS**: EC2 + RDS for scalable setup
- **DigitalOcean**: App Platform or Droplets

## 📧 Email Integration

The email service is currently a stub. To integrate real email:

1. Install nodemailer:
   ```bash
   npm install nodemailer @types/nodemailer
   ```

2. Update `.env` with SMTP credentials:
   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   ```

3. Implement email sending in `src/services/email.service.ts`

## 🔒 Security Best Practices

- ✅ JWT authentication for protected routes
- ✅ Password hashing with bcrypt
- ✅ Input validation with Zod
- ✅ Rate limiting
- ✅ CORS configuration
- ✅ SQL injection prevention (Prisma)
- ✅ File upload validation
- ✅ Environment variable secrets

## 📚 API Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "details": { ... }
}
```

## 🐛 Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running: `pg_isready`
- Check `DATABASE_URL` in `.env`
- Test connection: `psql $DATABASE_URL`

### Port Already in Use
- Change `PORT` in `.env`
- Or kill process using port 3000

### Prisma Client Not Generated
```bash
npm run prisma:generate
```

### Migration Issues
```bash
npx prisma migrate reset  # ⚠️ Deletes all data
npm run prisma:migrate
```

## 📄 License

ISC

## 👥 Support

For issues and questions, please refer to the main project documentation.

---

**Built with ❤️ for Engineers Esports**

