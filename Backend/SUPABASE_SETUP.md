# Supabase Integration Setup Guide

Complete guide to set up Supabase for the Inventory Management System Backend.

## 1. Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign in or create a new account
3. Click "New Project"
4. Fill in the project details:
   - **Name**: Inventory Management System
   - **Database Password**: Choose a strong password (save this!)
   - **Region**: Choose the closest region to your users
   - **Pricing Plan**: Free tier is fine for development

## 2. Get Your API Credentials

Once your project is created:

1. Go to **Project Settings** (gear icon in sidebar)
2. Navigate to **API** section
3. Copy these values:

   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon/public key**: `eyJhbGc...` (starts with eyJ)
   - **service_role key**: `eyJhbGc...` (starts with eyJ, different from anon)

⚠️ **IMPORTANT**: Keep the `service_role` key secret! Never expose it in frontend code.

## 3. Configure Environment Variables

1. In your Backend folder, copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and fill in your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
   JWT_SECRET=generate_a_random_string_here
   JWT_EXPIRES_IN=7d
   FRONTEND_URL=http://localhost:5173
   NODE_ENV=development
   API_PORT=3001
   ```

3. Generate a secure JWT_SECRET:
   ```bash
   # On Windows PowerShell:
   -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})
   
   # Or use an online generator like: https://randomkeygen.com/
   ```

## 4. Run Database Schema

Execute the SQL files in this order:

### Step 1: Create Tables
1. In Supabase dashboard, go to **SQL Editor** (in sidebar)
2. Click "New Query"
3. Copy the entire contents of `database/schema.sql`
4. Paste and click "Run" (or press Ctrl/Cmd + Enter)
5. Verify all tables are created (check for success message)

### Step 2: Create Functions
1. Create a new query in SQL Editor
2. Copy contents of `database/functions.sql`
3. Paste and run
4. Verify functions are created

### Step 3: Set Up Row Level Security (Optional but Recommended)
1. Create a new query in SQL Editor
2. Copy contents of `database/policies.sql`
3. Paste and run
4. This enables RLS and creates security policies

**Note**: For development, you can skip RLS policies. For production, they are highly recommended!

### Step 4: Seed Initial Data (Optional)
1. Create a new query in SQL Editor
2. Copy contents of `database/seed.sql`
3. Paste and run
4. This creates default admin and staff users, plus sample data

## 5. Verify Database Setup

### Check Tables
1. In Supabase dashboard, go to **Table Editor**
2. You should see these tables:
   - users
   - items
   - programs
   - trainees
   - lendings
   - anomalies
   - activity_logs

### Check Data (if you ran seed.sql)
1. Click on the `users` table
2. You should see admin and staff users
3. Click on `items` table
4. You should see sample items

## 6. Test the Connection

1. Install dependencies:
   ```bash
   cd Backend
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Test the API (in another terminal):
   ```bash
   # Test login
   curl -X POST http://localhost:3001/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@inventory.com","password":"admin123"}'
   ```

   You should get a response with a token if everything is set up correctly.

## 7. Default User Credentials

After running the seed file, you can log in with:

### Admin User
- **Email**: admin@inventory.com
- **Password**: admin123
- **Role**: admin

### Staff User
- **Email**: staff@inventory.com
- **Password**: admin123
- **Role**: staff

⚠️ **SECURITY WARNING**: Change these passwords immediately in production!

## 8. Enable Realtime (Optional)

If you want real-time subscriptions:

1. Go to **Database** > **Replication** in Supabase
2. Enable replication for tables you want to subscribe to:
   - items
   - lendings
   - anomalies
   - activity_logs

## 9. Configure Storage (Optional)

For storing item images and trainee photos:

1. Go to **Storage** in Supabase dashboard
2. Create a new bucket called `inventory-images`
3. Set it to **Public** if images should be publicly accessible
4. Update your code to use Supabase Storage for uploads

## 10. Production Checklist

Before deploying to production:

- [ ] Change all default passwords
- [ ] Enable Row Level Security (RLS)
- [ ] Review and adjust RLS policies
- [ ] Set up proper JWT secrets
- [ ] Configure CORS for your production domain
- [ ] Enable SSL/HTTPS
- [ ] Set up database backups
- [ ] Monitor database usage
- [ ] Set up error logging
- [ ] Configure rate limiting
- [ ] Review and minimize permissions

## Troubleshooting

### Connection Errors
- Verify your credentials in `.env`
- Check if Supabase project is active
- Ensure you're using the correct region URL

### Authentication Errors
- Make sure JWT_SECRET is set
- Verify user exists in database
- Check password hash matches

### Permission Errors
- If RLS is enabled, review policies
- Ensure service_role key is used for admin operations
- Check user roles match policy requirements

### SQL Errors
- Run schema.sql first, then functions.sql, then policies.sql
- Check for conflicting table names
- Ensure all foreign key references exist

## Useful Supabase Features

### SQL Editor Snippets
Save frequently used queries in SQL Editor for quick access.

### Database Webhooks
Set up webhooks to trigger actions on database events.

### Edge Functions
Deploy serverless functions alongside your database.

### Database Backups
Supabase automatically backs up your database daily on paid plans.

## Support Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Discord](https://discord.supabase.com)
- [Supabase GitHub](https://github.com/supabase/supabase)

## Next Steps

After completing Supabase setup:

1. Test all API endpoints
2. Configure your Frontend to use the Backend API
3. Set up authentication flow
4. Test item management features
5. Test lending system
6. Review anomaly detection
7. Check activity logs

Your Supabase integration is now ready! 🚀
