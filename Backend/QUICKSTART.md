# Supabase Integration - Quick Start

## 🚀 Setup in 5 Minutes

### 1. Create Supabase Project (2 min)
```
1. Go to supabase.com
2. Click "New Project"
3. Choose name, password, region
4. Wait for project to be ready
```

### 2. Get Credentials (1 min)
```
Settings → API → Copy:
- Project URL
- anon key
- service_role key
```

### 3. Configure Backend (1 min)
```bash
cd Backend
cp .env.example .env
# Edit .env with your credentials
```

### 4. Run Database Setup (1 min)
```
Supabase Dashboard → SQL Editor → Run in order:
1. schema.sql      (creates tables)
2. functions.sql   (creates helpers)
3. policies.sql    (optional - security)
4. seed.sql        (optional - test data)
```

### 5. Verify & Start (30 sec)
```bash
npm install
npm run verify-supabase  # Check everything
npm run dev              # Start server
```

## ✅ You're Done!

Test the API:
```bash
curl http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@inventory.com","password":"admin123"}'
```

---

## 📁 SQL Files Reference

| File | Purpose | Required |
|------|---------|----------|
| `schema.sql` | Create all tables | ✅ Yes |
| `functions.sql` | Helper functions | ✅ Yes |
| `policies.sql` | Row Level Security | ⚠️ Production only |
| `seed.sql` | Sample data | 🔧 Development only |

---

## 🔐 Default Credentials

After running `seed.sql`:

**Admin**
- Email: `admin@inventory.com`
- Password: `admin123`
- Role: admin

**Staff**
- Email: `staff@inventory.com`
- Password: `admin123`
- Role: staff

⚠️ **Change in production!**

---

## 🐛 Troubleshooting

### "Cannot connect to Supabase"
```bash
# Check your .env file
cat .env

# Verify credentials in Supabase dashboard
# Settings → API
```

### "Table doesn't exist"
```bash
# Run schema.sql in Supabase SQL Editor
# Then run verify script:
npm run verify-supabase
```

### "Authentication failed"
```bash
# Make sure you ran seed.sql
# Or create user manually in Supabase Table Editor
```

---

## 📚 Full Documentation

For detailed setup instructions: [SUPABASE_SETUP.md](SUPABASE_SETUP.md)

---

## 🎯 Next Steps

After Supabase is ready:

1. ✅ Test API endpoints
2. ✅ Connect Frontend to Backend
3. ✅ Test authentication flow
4. ✅ Deploy to production

---

## 💡 Helpful Commands

```bash
# Verify setup
npm run verify-supabase

# Install and verify
npm run setup

# Start development server
npm run dev

# Check TypeScript
npm run type-check

# Lint code
npm run lint

# Build for production
npm run build
```

---

## 🌐 Useful Links

- [Supabase Dashboard](https://app.supabase.com)
- [Supabase Docs](https://supabase.com/docs)
- [API Reference](README.md#api-routes)

---

**Need help?** Check [SUPABASE_SETUP.md](SUPABASE_SETUP.md) for complete guide.
