# Quick Start Backend Implementation

This is a minimal working backend to get you started quickly.

## Prerequisites
- Node.js 18+ installed
- PostgreSQL installed and running
- Basic knowledge of terminal/command line

## Quick Setup (5 minutes)

### 1. Create Backend Directory
```bash
cd engineers-esports-hub
mkdir backend
cd backend
```

### 2. Initialize and Install Dependencies
```bash
npm init -y
npm install express cors dotenv pg multer jsonwebtoken bcryptjs qrcode
npm install -D typescript @types/node @types/express @types/cors @types/pg @types/multer @types/jsonwebtoken @types/bcryptjs nodemon ts-node
```

### 3. Create Basic Files

#### `package.json` scripts section:
```json
{
  "scripts": {
    "dev": "nodemon --exec ts-node src/app.ts",
    "build": "tsc",
    "start": "node dist/app.js"
  }
}
```

#### `tsconfig.json`:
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
    "resolveJsonModule": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

#### `.env`:
```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=eresports_db
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=change-this-to-a-random-secret-key
UPI_ID=your-upi-id@paytm
FRONTEND_URL=http://localhost:8080
```

### 4. Database Setup
```sql
-- Connect to PostgreSQL and run:
CREATE DATABASE eresports_db;

-- Then connect to eresports_db and run:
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

### 5. Create Directory Structure
```bash
mkdir -p src/config src/controllers src/routes src/services uploads
```

### 6. Start Building

See the full implementation guide in `BACKEND_GUIDE.md` for complete code examples.

## Minimal Working Example

### `src/config/database.ts`
```typescript
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});
```

### `src/app.ts`
```typescript
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './config/database';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:8080' }));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Get all tournaments
app.get('/tournaments', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tournaments ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tournaments' });
  }
});

// Get single tournament
app.get('/tournaments/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tournaments WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Tournament not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tournament' });
  }
});

// Create tournament
app.post('/tournaments', async (req, res) => {
  try {
    const { name, date, time, location, prize_pool, registration_fee, max_teams, status, poster_url, description, rules } = req.body;
    const result = await pool.query(
      `INSERT INTO tournaments (name, date, time, location, prize_pool, registration_fee, max_teams, status, poster_url, description, rules)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
      [name, date, time, location, prize_pool, registration_fee, max_teams || 64, status || 'Registration Open', poster_url, description, rules]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create tournament' });
  }
});

// Get all registrations
app.get('/registrations', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM registrations ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch registrations' });
  }
});

// Create registration
app.post('/registrations', async (req, res) => {
  try {
    const { tournament_id, team_name, captain_name, player1, player2, player3, player4, player5, contact_number, email, amount, payment_status, payment_id, order_id } = req.body;
    const result = await pool.query(
      `INSERT INTO registrations (tournament_id, team_name, captain_name, player1, player2, player3, player4, player5, contact_number, email, amount, payment_status, payment_id, order_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING *`,
      [tournament_id, team_name, captain_name, player1, player2, player3, player4, player5, contact_number, email, amount, payment_status, payment_id, order_id]
    );
    
    // Update tournament teams_registered count
    await pool.query('UPDATE tournaments SET teams_registered = teams_registered + 1 WHERE id = $1', [tournament_id]);
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create registration' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
```

### Run the Server
```bash
npm run dev
```

## Testing

### Test with curl:
```bash
# Get tournaments
curl http://localhost:3000/tournaments

# Create tournament
curl -X POST http://localhost:3000/tournaments \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Tournament",
    "date": "2024-12-25",
    "time": "10:00:00",
    "location": "Online",
    "prize_pool": "₹50,000",
    "registration_fee": 249,
    "description": "Test description",
    "rules": "Test rules"
  }'
```

## Next Steps

1. Add remaining endpoints (PUT, DELETE)
2. Add file upload functionality
3. Add payment gateway integration
4. Add authentication
5. Add error handling and validation
6. See `BACKEND_GUIDE.md` for complete implementation

