# Database Setup Guide

## 🚀 Quick Setup (Fresh Installation)

### For a brand new database setup:

1. **Create a Supabase Project**
   - Go to [https://supabase.com](https://supabase.com)
   - Create a new account or sign in
   - Create a new project (takes ~2 minutes to provision)
   - Note down your project URL and API keys

2. **Run the Complete Setup Script**
   - In your Supabase dashboard, go to **SQL Editor**
   - Open `database/COMPLETE-SETUP.sql`
   - Copy the entire file and paste it into the SQL Editor
   - Click **Run** or press `Ctrl+Enter`
   - Wait for completion (~10 seconds)

3. **Verify Setup**
   - The script will display a summary showing:
     - ✅ Database setup complete!
     - User counts, program counts, etc.
     - Default login credentials
   
4. **Configure Environment Variables**
   - In your Backend folder, create `.env.local` (if not exists)
   - Add your Supabase credentials:
     ```
     NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
     SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
     JWT_SECRET=your_random_secret_key
     ```

5. **Test the Setup**
   - Run: `npm run verify-supabase` from the Backend folder
   - This will verify your connection and show table counts

## 📋 What Gets Created

**Tables:**
- `users` - System users (admin, staff-inventory, staff-trainees)
- `items` - Inventory items with QR codes
- `programs` - Training programs
- `trainees` - Program participants (21 fields)
- `lendings` - Item lending records
- `anomalies` - System alerts and anomalies
- `activity_logs` - Complete audit trail
- `cms_settings` - CMS configuration

**Indexes:** Performance indexes on all frequently queried columns

**Triggers:** Auto-update `updated_at` timestamps

**Sample Data:**
- 3 users (admin@bmdc.edu.ph, inventory@bmdc.edu.ph, trainees@bmdc.edu.ph)
- 3 programs (Web Dev, Data Science, Mobile Dev)
- 5 items (Laptops, Mouse, HDMI, Notebooks, USB Hub)
- 3 sample trainees

## 🔑 Default Login Credentials

All passwords: `admin123`

- **Admin**: admin@bmdc.edu.ph
- **Staff (Inventory)**: inventory@bmdc.edu.ph
- **Staff (Trainees)**: trainees@bmdc.edu.ph

## 🗂️ Database Files

- **COMPLETE-SETUP.sql** - Main setup script (USE THIS for fresh install)
- **functions.sql** - Helper functions (advanced features, optional)
- **policies.sql** - Row-Level Security policies (optional, for production)
- **setup-database.sql** - Legacy setup file (deprecated, use COMPLETE-SETUP.sql instead)

## ⚙️ Optional: Row Level Security (Production)

For production deployments, run the RLS policies:

1. After running COMPLETE-SETUP.sql
2. Go to SQL Editor in Supabase
3. Run `database/policies.sql`
4. This enables security policies for multi-tenant access

## 🛠️ Troubleshooting

**"User not found" errors after migration:**
- Run COMPLETE-SETUP.sql to create default users
- Clear your frontend localStorage
- Re-login with the new credentials

**Connection errors:**
- Verify `.env.local` has correct Supabase credentials
- Run `npm run verify-supabase` to test connection
- Check that your Supabase project is active (not paused)

**Need to reset database:**
- Simply run COMPLETE-SETUP.sql again
- It will DROP all tables and recreate them
- ⚠️ Warning: This deletes ALL data!

## 📞 Support

For detailed setup instructions, see [../SUPABASE_SETUP.md](../SUPABASE_SETUP.md)

## Default Users

After running the seed file, you'll have:
- **Admin User**
  - Email: admin@inventory.com
  - Password: admin123
  - Role: admin

- **Staff User**
  - Email: staff@inventory.com
  - Password: admin123
  - Role: staff

**IMPORTANT:** Change these passwords immediately in production!

## Indexes

The schema includes indexes on commonly queried fields to improve performance. These are automatically created when you run the schema file.

## Triggers

Automatic `updated_at` timestamp triggers are set up for all tables to track when records are modified.
