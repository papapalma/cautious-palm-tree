# 🚀 DATABASE RESET INSTRUCTIONS

## What We Did

1. ✅ Removed unnecessary migration files:
   - `migrate-roles-to-3-system.sql` (deleted)
   - `add-purchase-condition-columns.sql` (deleted)

2. ✅ Created comprehensive setup file:
   - `COMPLETE-SETUP.sql` - Single file to set up everything

3. ✅ Updated verification script:
   - Now checks for correct BMDC users

4. ✅ Updated documentation:
   - `README.md` with clear instructions

## 📋 What You Need To Do NOW

### Step 1: Drop All Tables in Supabase

1. Open your **Supabase Dashboard**
2. Go to **SQL Editor** (left sidebar)
3. Click **"New Query"**
4. Copy and paste this SQL:

```sql
-- DROP ALL TABLES (This deletes everything!)
DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS anomalies CASCADE;
DROP TABLE IF EXISTS lendings CASCADE;
DROP TABLE IF EXISTS trainees CASCADE;
DROP TABLE IF EXISTS programs CASCADE;
DROP TABLE IF EXISTS items CASCADE;
DROP TABLE IF EXISTS cms_settings CASCADE;
DROP TABLE IF EXISTS users CASCADE;
```

5. Click **Run** or press `Ctrl+Enter`
6. You should see: "Success. No rows returned"

### Step 2: Run the Complete Setup

1. Still in **SQL Editor**
2. Click **"New Query"** again
3. Open the file: `Backend/database/COMPLETE-SETUP.sql`
4. Copy the **entire file** contents
5. Paste into the SQL Editor
6. Click **Run** or press `Ctrl+Enter`
7. Wait ~10 seconds for completion

### Step 3: Verify Success

You should see output like:

```
✅ Database setup complete!

Users created: 3
Programs created: 3
Items created: 5
Trainees created: 3

📧 Login: admin@bmdc.edu.ph | 👤 Username: admin | 🔑 Role: admin
📧 Login: inventory@bmdc.edu.ph | 👤 Username: staff-inventory | 🔑 Role: staff-inventory
📧 Login: trainees@bmdc.edu.ph | 👤 Username: staff-trainees | 🔑 Role: staff-trainees
```

### Step 4: Verify Locally

1. Open terminal in `Backend` folder
2. Run: `npm run verify-supabase`
3. Should show:
   - ✅ Connection successful
   - ✅ users: 3 records
   - ✅ items: 5 records
   - ✅ programs: 3 records
   - ✅ trainees: 3 records

### Step 5: Clear Frontend Storage & Re-login

1. Open your browser
2. Open DevTools (F12)
3. Go to **Application** tab → **Local Storage**
4. Clear all `bmdc-*` items
5. Clear `auth_token`
6. Refresh the page
7. Login with:
   - Email: `admin@bmdc.edu.ph`
   - Password: `admin123`

## 🔑 New Login Credentials

All passwords: `admin123`

| Email | Username | Role |
|-------|----------|------|
| admin@bmdc.edu.ph | admin | Administrator |
| inventory@bmdc.edu.ph | staff-inventory | Staff (Inventory) |
| trainees@bmdc.edu.ph | staff-trainees | Staff (Trainees) |

## ✅ What Changed

### Database Schema
- ✅ Users table now has 3 roles: `admin`, `staff-inventory`, `staff-trainees`
- ✅ All tables have proper indexes
- ✅ All tables have auto-update triggers
- ✅ Sample data with correct foreign key references

### Files Removed
- ❌ `migrate-roles-to-3-system.sql` (no longer needed)
- ❌ `add-purchase-condition-columns.sql` (columns now in main setup)
- ❌ `setup-database.sql` (replaced by COMPLETE-SETUP.sql)

### Files Kept
- ✅ `COMPLETE-SETUP.sql` - Main setup file (USE THIS)
- ✅ `functions.sql` - Advanced helper functions (optional)
- ✅ `policies.sql` - Row-Level Security (optional for production)
- ✅ `README.md` - Updated instructions

## 🐛 Troubleshooting

**"Relation does not exist" errors:**
- You forgot to run COMPLETE-SETUP.sql
- Run it now in Supabase SQL Editor

**"User not found" (404) errors:**
- Old users are deleted
- New users are in database
- Clear frontend localStorage
- Re-login with new credentials

**"Role constraint violation":**
- Old constraint still exists
- Drop all tables first (Step 1)
- Then run COMPLETE-SETUP.sql (Step 2)

**Backend won't start:**
- Check `.env.local` has correct Supabase credentials
- Run `npm run verify-supabase` to test

## 📞 Next Steps After Database is Set Up

1. Make sure backend is running: `npm run dev` (in Backend folder)
2. Make sure frontend is running: `npm run dev` (in Frontend folder)
3. Navigate to Account Management page
4. Should see 3 users listed
5. Try editing a user - should work now!

---

**Summary:** Drop tables → Run COMPLETE-SETUP.sql → Clear localStorage → Login with new credentials
