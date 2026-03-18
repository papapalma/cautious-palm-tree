# Inventory Management System - Backend

Next.js backend API for the Inventory Management System with Supabase integration.

## 📚 Documentation Quick Links

- 🚀 **[QUICKSTART.md](QUICKSTART.md)** - Get started in 5 minutes
- 📖 **[SUPABASE_SETUP.md](SUPABASE_SETUP.md)** - Complete Supabase setup guide
- ✅ **[SETUP_CHECKLIST.md](SETUP_CHECKLIST.md)** - Track your setup progress
- 💾 **[database/README.md](database/README.md)** - Database schema reference

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT
- **Validation**: Zod

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Supabase project set up

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up Supabase:
   - Follow the complete guide in [SUPABASE_SETUP.md](SUPABASE_SETUP.md)
   - Create your Supabase project
   - Run the database migrations
   - Get your API credentials

3. Set up environment variables:
```bash
cp .env.example .env
```

Then edit `.env` with your Supabase credentials and other configuration values.

4. Verify Supabase connection:
```bash
npm run verify-supabase
```

This will check your configuration and ensure everything is set up correctly.

5. Run the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:3001`.

### Quick Setup (All-in-One)

```bash
npm run setup
```

This will install dependencies and verify your Supabase configuration.

## API Routes

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Items
- `GET /api/items` - Get all items
- `GET /api/items/:id` - Get item by ID
- `POST /api/items` - Create new item
- `PUT /api/items/:id` - Update item
- `DELETE /api/items/:id` - Delete item

### Trainees
- `GET /api/trainees` - Get all trainees
- `GET /api/trainees/:id` - Get trainee by ID
- `POST /api/trainees` - Create new trainee
- `PUT /api/trainees/:id` - Update trainee
- `DELETE /api/trainees/:id` - Delete trainee

### Programs
- `GET /api/programs` - Get all programs
- `GET /api/programs/:id` - Get program by ID
- `POST /api/programs` - Create new program
- `PUT /api/programs/:id` - Update program
- `DELETE /api/programs/:id` - Delete program

### Lendings
- `GET /api/lendings` - Get all lendings
- `GET /api/lendings/:id` - Get lending by ID
- `POST /api/lendings` - Create new lending
- `PUT /api/lendings/:id` - Update lending status
- `POST /api/lendings/:id/return` - Return items

### Anomalies
- `GET /api/anomalies` - Get all anomalies
- `GET /api/anomalies/:id` - Get anomaly by ID
- `POST /api/anomalies/:id/resolve` - Resolve anomaly

### Activity Logs
- `GET /api/activity-logs` - Get activity logs

### Reports
- `GET /api/reports/inventory` - Get inventory report
- `GET /api/reports/lendings` - Get lendings report
- `GET /api/reports/anomalies` - Get anomalies report

## Project Structure

```
Backend/
├── database/
│   ├── schema.sql       # Database tables
│   ├── functions.sql    # PostgreSQL functions
│   ├── policies.sql     # Row Level Security
│   ├── seed.sql         # Sample data
│   └── README.md        # Database docs
├── scripts/
│   └── verify-supabase.js  # Verification script
├── src/
│   ├── app/
│   │   └── api/         # Next.js API routes
│   ├── lib/
│   │   ├── supabase.ts       # Supabase client
│   │   ├── supabase-admin.ts # Admin operations
│   │   ├── auth.ts           # Auth utilities
│   │   └── db.ts             # Database helpers
│   ├── middleware/
│   │   ├── auth.ts           # Auth middleware
│   │   └── errorHandler.ts  # Error handling
│   ├── services/
│   │   ├── itemService.ts
│   │   ├── traineeService.ts
│   │   ├── programService.ts
│   │   ├── lendingService.ts
│   │   ├── anomalyService.ts
│   │   └── activityLogService.ts
│   ├── types/
│   │   └── index.ts     # TypeScript types
│   └── utils/
│       ├── validators.ts     # Zod schemas
│       ├── responses.ts      # API responses
│       └── logger.ts         # Logging
├── .env.example         # Environment template
├── package.json
├── tsconfig.json
├── next.config.js
├── QUICKSTART.md        # Quick setup guide
├── SUPABASE_SETUP.md    # Complete setup guide
├── SETUP_CHECKLIST.md   # Progress tracker
└── README.md            # This file
```

## Troubleshooting

### Cannot connect to Supabase
- Verify credentials in `.env`
- Check Supabase project is active
- Run `npm run verify-supabase`

### Table doesn't exist errors
- Run `database/schema.sql` in Supabase SQL Editor
- Run `database/functions.sql`
- Verify with `npm run verify-supabase`

### Authentication errors
- Ensure `JWT_SECRET` is set in `.env`
- Verify users exist (run `database/seed.sql`)
- Check password is correct (default: admin123)

For more help, see [SUPABASE_SETUP.md](SUPABASE_SETUP.md#troubleshooting)

**Critical variables:**
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anon/public key
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key (keep secret!)
- `JWT_SECRET` - Secret key for JWT tokens (generate a random string)
- `FRONTEND_URL` - Your frontend URL for CORS

See [SUPABASE_SETUP.md](SUPABASE_SETUP.md) for how to get these values.

## Available Scripts

```bash
npm run dev          # Start development server on port 3001
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Run ESLint
npm run type-check   # Check TypeScript types
npm run verify-supabase  # Verify Supabase connection
npm run setup        # Install & verify in one command
```

## Project Structure

Private - All rights reserved
