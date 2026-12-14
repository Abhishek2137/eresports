# Engineers Esports - Complete Backend Implementation Guide

## 📋 Project Overview

This is a **React + TypeScript + Vite** frontend application for Engineers Esports, a BGMI tournament management platform. The frontend is already built and expects a backend API at `http://localhost:3000`.

## 🎯 Current Frontend State

### Technology Stack
- **Frontend**: React 18, TypeScript, Vite
- **UI Library**: shadcn/ui (Radix UI components)
- **Styling**: Tailwind CSS
- **State Management**: React Query (TanStack Query)
- **Routing**: React Router v6
- **Form Handling**: React Hook Form + Zod

### Features Implemented
1. **Public Pages**: Home, About, Events, Tournament Details, Contact
2. **Admin Dashboard**: Login, Dashboard, Team Management, Event Management, Payment Tracking
3. **Team Registration**: Tournament registration with payment gateway
4. **Payment Integration**: UPI payment gateway with QR code

## 🔌 Required API Endpoints

Based on the frontend code analysis, here are all the endpoints your backend needs to implement:

### 1. Tournament Management
```
GET    /tournaments              - Get all tournaments
GET    /tournaments/:id          - Get single tournament
POST   /tournaments              - Create tournament
PUT    /tournaments/:id          - Update tournament
DELETE /tournaments/:id          - Delete tournament
```

### 2. Registration Management
```
GET    /registrations            - Get all registrations
GET    /registrations/:id        - Get single registration
POST   /registrations            - Create registration
PUT    /registrations/:id        - Update registration
DELETE /registrations/:id        - Delete registration
```

### 3. Payment Processing
```
POST   /api/payment/create       - Create payment order
GET    /api/payment/status/:id   - Get payment status
POST   /api/payment/verify       - Manually verify payment
GET    /api/payments/export      - Export payments (CSV)
```

### 4. File Upload
```
POST   /upload                   - Upload tournament poster/image
```

### 5. Admin Authentication (Optional Enhancement)
```
POST   /admin/login              - Admin login
POST   /admin/logout             - Admin logout
GET    /admin/me                 - Get current admin
```

### 6. Contact Form (Optional Enhancement)
```
POST   /contact                  - Submit contact form
```

## 📊 Database Schema

### Tournaments Table
```sql
CREATE TABLE tournaments (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  location VARCHAR(255) NOT NULL,
  prize_pool VARCHAR(100) NOT NULL,
  registration_fee DECIMAL(10, 2) NOT NULL,
  max_teams INTEGER DEFAULT 64,
  status VARCHAR(50) DEFAULT 'Registration Open',
  poster_url TEXT,
  description TEXT,
  rules TEXT,
  teams_registered INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Registrations Table
```sql
CREATE TABLE registrations (
  id SERIAL PRIMARY KEY,
  tournament_id INTEGER REFERENCES tournaments(id) ON DELETE CASCADE,
  team_name VARCHAR(255) NOT NULL,
  captain_name VARCHAR(255) NOT NULL,
  player1 VARCHAR(255) NOT NULL,
  player2 VARCHAR(255) NOT NULL,
  player3 VARCHAR(255) NOT NULL,
  player4 VARCHAR(255) NOT NULL,
  player5 VARCHAR(255),
  contact_number VARCHAR(20) NOT NULL,
  email VARCHAR(255) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  payment_status VARCHAR(50) DEFAULT 'Pending',
  payment_id VARCHAR(255),
  order_id VARCHAR(255) UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Payments Table
```sql
CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  registration_id INTEGER REFERENCES registrations(id) ON DELETE CASCADE,
  order_id VARCHAR(255) UNIQUE NOT NULL,
  payment_id VARCHAR(255),
  amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending',
  upi_id VARCHAR(255),
  qr_code_url TEXT,
  verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Team Members Table (Optional)
```sql
CREATE TABLE team_members (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(255) NOT NULL,
  photo_url TEXT,
  contact VARCHAR(20),
  email VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Admin Users Table
```sql
CREATE TABLE admin_users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP
);
```

### Contact Messages Table (Optional)
```sql
CREATE TABLE contact_messages (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🛠️ Backend Technology Options

### Option 1: Node.js + Express (Recommended for Quick Start)
**Pros**: JavaScript/TypeScript, easy integration, large ecosystem
**Tech Stack**:
- Express.js
- TypeScript
- PostgreSQL (via pg or Prisma)
- Multer (file uploads)
- JWT (authentication)
- bcrypt (password hashing)

### Option 2: Node.js + Fastify
**Pros**: Faster than Express, better performance
**Tech Stack**: Similar to Express but with Fastify

### Option 3: Python + FastAPI
**Pros**: Fast, modern, great documentation
**Tech Stack**:
- FastAPI
- SQLAlchemy (ORM)
- PostgreSQL
- Pydantic (validation)

### Option 4: NestJS (Enterprise-Grade)
**Pros**: Built-in TypeScript, modular architecture, great for large apps
**Tech Stack**:
- NestJS
- TypeORM or Prisma
- PostgreSQL

## 📦 Recommended Implementation: Node.js + Express + TypeScript

### Project Structure
```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   └── env.ts
│   ├── controllers/
│   │   ├── tournament.controller.ts
│   │   ├── registration.controller.ts
│   │   ├── payment.controller.ts
│   │   ├── upload.controller.ts
│   │   └── admin.controller.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   └── upload.middleware.ts
│   ├── models/
│   │   ├── Tournament.ts
│   │   ├── Registration.ts
│   │   ├── Payment.ts
│   │   └── Admin.ts
│   ├── routes/
│   │   ├── tournament.routes.ts
│   │   ├── registration.routes.ts
│   │   ├── payment.routes.ts
│   │   ├── upload.routes.ts
│   │   └── admin.routes.ts
│   ├── services/
│   │   ├── tournament.service.ts
│   │   ├── registration.service.ts
│   │   ├── payment.service.ts
│   │   └── email.service.ts
│   ├── utils/
│   │   ├── logger.ts
│   │   └── validators.ts
│   └── app.ts
├── uploads/
├── .env
├── package.json
├── tsconfig.json
└── README.md
```

### Step-by-Step Setup

#### 1. Initialize Project
```bash
mkdir backend
cd backend
npm init -y
npm install express cors dotenv
npm install -D typescript @types/node @types/express @types/cors ts-node nodemon
npm install pg @types/pg
npm install multer @types/multer
npm install jsonwebtoken @types/jsonwebtoken
npm install bcryptjs @types/bcryptjs
npm install qrcode @types/qrcode
```

#### 2. Create `tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

#### 3. Create `.env` file
```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/eresports_db
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d
UPLOAD_DIR=./uploads
UPI_ID=your-upi-id@paytm
FRONTEND_URL=http://localhost:8080
```

#### 4. Database Setup (PostgreSQL)
```bash
# Install PostgreSQL, then:
createdb eresports_db

# Run the SQL schema from above
psql eresports_db < schema.sql
```

## 🔐 Authentication Flow

### Admin Login
1. Frontend sends credentials to `/admin/login`
2. Backend validates and returns JWT token
3. Frontend stores token in localStorage
4. Frontend includes token in `Authorization: Bearer <token>` header
5. Backend middleware validates token on protected routes

## 💳 Payment Integration

### UPI Payment Flow
1. User submits registration form
2. Frontend calls `/api/payment/create` with order details
3. Backend:
   - Creates payment record
   - Generates UPI QR code
   - Returns QR code URL and UPI ID
4. Frontend displays QR code
5. Frontend polls `/api/payment/status/:id` every 3 seconds
6. Backend checks payment status (manual verification or webhook)
7. On success, update registration payment_status to "Paid"

### Payment Gateway Options
- **Razorpay**: Full payment gateway with UPI support
- **Paytm**: Indian payment gateway
- **PhonePe**: UPI payments
- **Manual UPI**: Generate QR codes, manual verification

## 📁 File Upload Implementation

### Using Multer
```typescript
import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'poster-' + uniqueSuffix + path.extname(file.originalname));
  }
});

export const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});
```

## 🔄 API Response Format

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

## 🚀 Deployment Considerations

### Environment Variables
- Production database URL
- JWT secret (strong, random)
- File storage (local or cloud: AWS S3, Cloudinary)
- CORS origins
- Payment gateway credentials

### Security Best Practices
1. **CORS**: Configure allowed origins
2. **Rate Limiting**: Prevent abuse
3. **Input Validation**: Validate all inputs
4. **SQL Injection**: Use parameterized queries
5. **File Upload**: Validate file types and sizes
6. **Authentication**: Secure JWT implementation
7. **HTTPS**: Use SSL in production

### Database
- Use connection pooling
- Implement migrations
- Regular backups
- Index optimization

## 📝 Example Implementation Files

### Basic Express Server (`src/app.ts`)
```typescript
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import tournamentRoutes from './routes/tournament.routes';
import registrationRoutes from './routes/registration.routes';
import paymentRoutes from './routes/payment.routes';
import uploadRoutes from './routes/upload.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:8080',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/tournaments', tournamentRoutes);
app.use('/registrations', registrationRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/upload', uploadRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

## 🧪 Testing

### API Testing Tools
- **Postman**: Manual API testing
- **Insomnia**: Alternative to Postman
- **Jest + Supertest**: Automated testing

### Test Endpoints
1. Create tournament
2. Register team
3. Create payment
4. Verify payment
5. Export data

## 📚 Additional Resources

### Database ORM Options
- **Prisma**: Modern, type-safe ORM
- **TypeORM**: Full-featured ORM
- **Sequelize**: Mature ORM
- **Raw SQL**: Direct PostgreSQL queries

### Payment Gateway Integration
- Razorpay Documentation: https://razorpay.com/docs/
- Paytm Developer: https://developer.paytm.com/
- PhonePe API: https://developer.phonepe.com/

### File Storage Options
- **Local Storage**: Simple, for development
- **AWS S3**: Scalable cloud storage
- **Cloudinary**: Image optimization
- **Firebase Storage**: Google cloud storage

## 🎯 Next Steps

1. **Choose your backend technology** (Node.js/Express recommended)
2. **Set up database** (PostgreSQL)
3. **Implement core endpoints** (Tournaments, Registrations)
4. **Add file upload** functionality
5. **Integrate payment gateway** (UPI/Razorpay)
6. **Add authentication** for admin routes
7. **Test all endpoints** with Postman
8. **Deploy backend** (Heroku, Railway, AWS, etc.)
9. **Update frontend API URLs** for production
10. **Set up monitoring** and error tracking

## 🔗 Frontend-Backend Integration

### Update Frontend API Base URL
Create `src/lib/api.ts`:
```typescript
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const api = {
  get: async (endpoint: string) => {
    const response = await fetch(`${API_BASE_URL}${endpoint}`);
    return response.json();
  },
  post: async (endpoint: string, data: any) => {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  },
  // ... other methods
};
```

### Environment Variables
Create `.env` in frontend:
```
VITE_API_URL=http://localhost:3000
```

## ✅ Checklist

- [ ] Set up backend project structure
- [ ] Configure database (PostgreSQL)
- [ ] Create database schema
- [ ] Implement tournament endpoints
- [ ] Implement registration endpoints
- [ ] Implement payment endpoints
- [ ] Add file upload functionality
- [ ] Add admin authentication
- [ ] Test all endpoints
- [ ] Set up CORS properly
- [ ] Add error handling
- [ ] Add input validation
- [ ] Deploy backend
- [ ] Update frontend API URLs
- [ ] Test end-to-end flow

---

**Need help?** This guide provides the foundation. You can extend it with:
- Email notifications
- SMS notifications
- Real-time updates (WebSockets)
- Analytics dashboard
- Advanced reporting
- Multi-language support

