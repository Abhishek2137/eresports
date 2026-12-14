# Quick Setup Guide

## Step 1: Install Dependencies
```bash
npm install
```

## Step 2: Create Environment File
Create a `.env` file in the backend directory with the following content:

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/eresports_db

# Server
PORT=3000
NODE_ENV=development

# JWT Authentication
JWT_SECRET=change-me-to-a-strong-random-secret-key-min-32-chars
JWT_EXPIRES_IN=7d

# File Upload
UPLOAD_DIR=./uploads

# Payment
UPI_ID=your-upi-id@upi

# Frontend
FRONTEND_URL=http://localhost:8080

# Email (for future use)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

**Important:** Replace the placeholder values with your actual configuration:
- `DATABASE_URL`: Your PostgreSQL connection string
- `JWT_SECRET`: Generate a strong random secret (at least 32 characters)
- `UPI_ID`: Your UPI ID for payment QR codes

## Step 3: Set Up Database

### Create Database
```bash
createdb eresports_db
```

Or using psql:
```sql
CREATE DATABASE eresports_db;
```

### Run Migrations
```bash
# Generate Prisma Client
npm run prisma:generate

# Create and apply migrations
npm run prisma:migrate
# When prompted, enter migration name: "init"
```

### Seed Database
```bash
npm run prisma:seed
```

This creates:
- Admin user: `admin@esports.com` / `admin123`
- Sample tournament
- Sample team members

## Step 4: Start Development Server
```bash
npm run dev
```

The server will start on `http://localhost:3000`

## Step 5: Test the API

### Health Check
```bash
curl http://localhost:3000/health
```

### Admin Login
```bash
curl -X POST http://localhost:3000/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@esports.com","password":"admin123"}'
```

Save the token from the response for protected routes.

### Get Tournaments
```bash
curl http://localhost:3000/tournaments
```

## Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running: `pg_isready`
- Check `DATABASE_URL` in `.env`
- Verify database exists: `psql -l | grep eresports_db`

### Port Already in Use
- Change `PORT` in `.env` to a different port
- Or kill the process: `lsof -ti:3000 | xargs kill`

### Prisma Client Not Generated
```bash
npm run prisma:generate
```

### Migration Issues
```bash
# Reset database (⚠️ deletes all data)
npx prisma migrate reset

# Then run migrations again
npm run prisma:migrate
```

## Next Steps

1. Import `postman_collection.json` into Postman for easy API testing
2. Update frontend to connect to `http://localhost:3000`
3. Test the complete registration + payment flow
4. Configure production environment variables
5. Deploy backend to your hosting platform

## Production Checklist

- [ ] Change `JWT_SECRET` to a strong random value
- [ ] Change admin password (create new admin or update existing)
- [ ] Set `NODE_ENV=production`
- [ ] Configure production `DATABASE_URL`
- [ ] Set production `FRONTEND_URL`
- [ ] Set up file storage (S3, Cloudinary, etc.)
- [ ] Configure email service
- [ ] Set up monitoring and logging
- [ ] Enable HTTPS
- [ ] Set up database backups

