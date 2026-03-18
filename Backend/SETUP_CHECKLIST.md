# Supabase Integration Checklist

Use this checklist to track your Supabase setup progress.

## Pre-Setup

- [ ] Node.js 18+ installed
- [ ] npm or yarn package manager installed
- [ ] Code editor ready (VS Code recommended)
- [ ] Internet connection available

## Supabase Account & Project

- [ ] Created Supabase account at [supabase.com](https://supabase.com)
- [ ] Created new project
- [ ] Saved database password securely
- [ ] Project is fully initialized (green status)

## Get Credentials

- [ ] Copied Project URL from Settings → API
- [ ] Copied `anon` key from Settings → API
- [ ] Copied `service_role` key from Settings → API
- [ ] Generated JWT secret (random 32+ character string)

## Environment Configuration

- [ ] Created `.env` file in Backend folder
- [ ] Set `NEXT_PUBLIC_SUPABASE_URL`
- [ ] Set `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] Set `SUPABASE_SERVICE_ROLE_KEY`
- [ ] Set `JWT_SECRET`
- [ ] Set `FRONTEND_URL` (default: http://localhost:5173)
- [ ] Set `NODE_ENV` to development
- [ ] Verified all environment variables are set

## Database Setup

### Tables (Required)
- [ ] Opened Supabase SQL Editor
- [ ] Copied `database/schema.sql`
- [ ] Ran schema.sql successfully
- [ ] Verified all 7 tables created (users, items, programs, trainees, lendings, anomalies, activity_logs)

### Functions (Required)
- [ ] Opened new query in SQL Editor
- [ ] Copied `database/functions.sql`
- [ ] Ran functions.sql successfully
- [ ] Verified functions created (check Database → Functions)

### Security Policies (Optional - Production Recommended)
- [ ] Copied `database/policies.sql`
- [ ] Ran policies.sql successfully
- [ ] Verified RLS enabled on tables

### Sample Data (Optional - Development)
- [ ] Copied `database/seed.sql`
- [ ] Ran seed.sql successfully
- [ ] Verified admin user exists in users table
- [ ] Verified sample items exist in items table

## Backend Installation

- [ ] Navigated to Backend folder in terminal
- [ ] Ran `npm install`
- [ ] All dependencies installed without errors
- [ ] No TypeScript compilation errors

## Verification

- [ ] Ran `npm run verify-supabase`
- [ ] All environment variables checked ✅
- [ ] Connection to Supabase successful ✅
- [ ] All tables exist and accessible ✅
- [ ] Default users found (if seed.sql was run) ✅

## Testing

- [ ] Started dev server with `npm run dev`
- [ ] Server running on port 3001
- [ ] No startup errors in console
- [ ] Tested login endpoint with curl or Postman
- [ ] Received valid JWT token
- [ ] Able to fetch items from API

## Optional Enhancements

- [ ] Enabled Realtime on required tables
- [ ] Created Storage bucket for images
- [ ] Configured CORS for frontend URL
- [ ] Set up database backups
- [ ] Reviewed RLS policies for security

## Production Readiness (Before Deploy)

- [ ] Changed all default passwords
- [ ] Enabled Row Level Security (RLS)
- [ ] Reviewed and tested all RLS policies
- [ ] Used strong, unique JWT_SECRET
- [ ] Configured production CORS settings
- [ ] Set up proper error logging
- [ ] Tested all API endpoints
- [ ] Set up monitoring/alerting
- [ ] Database backups configured
- [ ] Reviewed and minimized permissions
- [ ] SSL/HTTPS configured
- [ ] Rate limiting implemented
- [ ] Environment variables secured (not in git)

## Documentation Review

- [ ] Read [QUICKSTART.md](QUICKSTART.md)
- [ ] Read [SUPABASE_SETUP.md](SUPABASE_SETUP.md)
- [ ] Read [README.md](README.md)
- [ ] Reviewed API routes documentation
- [ ] Understand authentication flow
- [ ] Know how to debug common issues

## Next Steps

- [ ] Connect Frontend to Backend API
- [ ] Test user authentication
- [ ] Test item management
- [ ] Test lending system
- [ ] Test anomaly detection
- [ ] Review activity logs
- [ ] Deploy to production

---

## Quick Commands Reference

```bash
# Install dependencies
npm install

# Verify Supabase setup
npm run verify-supabase

# Start development server
npm run dev

# Build for production
npm run build

# Run production server
npm start
```

---

## Need Help?

If you're stuck on any step:

1. Check [SUPABASE_SETUP.md](SUPABASE_SETUP.md) for detailed instructions
2. Review the Troubleshooting section
3. Verify your `.env` file has correct values
4. Check Supabase dashboard for any errors
5. Look at console logs for error messages

---

**Tip**: Save this file and check off items as you complete them!

✅ = Completed | ⏳ = In Progress | ❌ = Blocked/Need Help
