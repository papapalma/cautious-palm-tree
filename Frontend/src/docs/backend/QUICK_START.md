# ⚡ Quick Start Guide - BMDC Backend
## Get Your Backend Running in 30 Minutes!

---

## 🚀 Overview

This quick start guide will help you set up the BMDC backend quickly for development purposes.

---

## ✅ Prerequisites

```bash
# Check if you have Node.js (v18+)
node --version

# Check if you have MySQL (v8.0+)
mysql --version

# Check if you have Git
git --version
```

If any are missing, install them first!

---

## 📦 Step 1: Setup Project

```bash
# Create project directory
mkdir bmdc-backend
cd bmdc-backend

# Initialize Node.js project
npm init -y

# Install dependencies
npm install express mysql2 bcryptjs jsonwebtoken dotenv cors helmet \
  express-rate-limit express-validator morgan multer uuid date-fns \
  qrcode pdfkit nodemailer

# Install dev dependencies
npm install --save-dev nodemon
```

---

## 🗄️ Step 2: Setup Database

```bash
# Login to MySQL
mysql -u root -p

# Run these SQL commands
```

```sql
-- Create database
CREATE DATABASE bmdc_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create user
CREATE USER 'bmdc_user'@'localhost' IDENTIFIED BY 'bmdc_password_123';

-- Grant privileges
GRANT ALL PRIVILEGES ON bmdc_db.* TO 'bmdc_user'@'localhost';
FLUSH PRIVILEGES;

-- Use the database
USE bmdc_db;

-- Create users table
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role ENUM('administrator', 'staff_trainee', 'staff_inventory') NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP NULL,
  failed_login_attempts INT DEFAULT 0,
  locked_until TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert admin user (password: Admin@123)
-- Generate hash at: https://bcrypt-generator.com/ (use 10 rounds)
-- Or use this temporary one:
INSERT INTO users (id, username, email, password_hash, full_name, role) VALUES
('admin-001', 'admin', 'admin@bmdc.local', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'BMDC Administrator', 'administrator');

-- Exit MySQL
EXIT;
```

---

## ⚙️ Step 3: Create Configuration Files

### **Create `.env` file:**

```bash
nano .env
```

```env
# Server
NODE_ENV=development
PORT=5000
API_VERSION=v1

# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=bmdc_db
DB_USER=bmdc_user
DB_PASSWORD=bmdc_password_123

# JWT Secrets (use these for development only!)
JWT_SECRET=dev_jwt_secret_key_min_32_characters_long_12345
JWT_REFRESH_SECRET=dev_refresh_secret_key_min_32_characters_long_67890
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# Security
BCRYPT_ROUNDS=10
MAX_LOGIN_ATTEMPTS=5

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

---

## 💻 Step 4: Create Basic Server Files

### **Create `src/config/database.js`:**

```bash
mkdir -p src/config
nano src/config/database.js
```

```javascript
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

pool.getConnection()
  .then(connection => {
    console.log('✅ Database connected');
    connection.release();
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
  });

module.exports = pool;
```

### **Create `src/middleware/auth.js`:**

```bash
mkdir -p src/middleware
nano src/middleware/auth.js
```

```javascript
const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required',
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: 'Invalid token',
      });
    }
    req.user = user;
    next();
  });
};

const generateAccessToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRATION,
  });
};

const generateRefreshToken = (payload) => {
  return jwt.sign({ ...payload, type: 'refresh' }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRATION,
  });
};

module.exports = {
  authenticateToken,
  generateAccessToken,
  generateRefreshToken,
};
```

### **Create `src/routes/auth.js`:**

```bash
mkdir -p src/routes
nano src/routes/auth.js
```

```javascript
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const { generateAccessToken, generateRefreshToken } = require('../middleware/auth');

const router = express.Router();

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Get user
    const [users] = await db.execute(
      'SELECT * FROM users WHERE username = ? AND is_active = TRUE',
      [username]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password',
      });
    }

    const user = users[0];

    // Verify password
    const isValid = await bcrypt.compare(password, user.password_hash);

    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password',
      });
    }

    // Generate tokens
    const tokenPayload = {
      userId: user.id,
      username: user.username,
      role: user.role,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Update last login
    await db.execute('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);

    // Send response
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          fullName: user.full_name,
          role: user.role,
        },
        tokens: {
          accessToken,
          refreshToken,
          expiresIn: 900,
        },
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

// Test endpoint
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Auth API is working!',
  });
});

module.exports = router;
```

### **Create `src/app.js`:**

```bash
nano src/app.js
```

```javascript
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./routes/auth');

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Routes
const apiVersion = process.env.API_VERSION || 'v1';
app.use(`/api/${apiVersion}/auth`, authRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
});

module.exports = app;
```

### **Create `server.js`:**

```bash
nano server.js
```

```javascript
require('dotenv').config();
const app = require('./src/app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('🚀 BMDC Backend Server');
  console.log(`📍 Port: ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log(`📝 API: http://localhost:${PORT}/api/v1`);
  console.log(`❤️  Health: http://localhost:${PORT}/health`);
});
```

### **Update `package.json`:**

```bash
nano package.json
```

Add scripts:
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

---

## ▶️ Step 5: Start the Server

```bash
# Start development server
npm run dev
```

You should see:
```
🚀 BMDC Backend Server
📍 Port: 5000
🌍 Environment: development
📝 API: http://localhost:5000/api/v1
❤️  Health: http://localhost:5000/health
✅ Database connected
```

---

## 🧪 Step 6: Test the API

### **Test Health Endpoint:**

```bash
curl http://localhost:5000/health
```

Should return:
```json
{
  "status": "ok",
  "timestamp": "2024-02-18T10:00:00.000Z"
}
```

### **Test Login:**

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin@123"}'
```

Should return:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "admin-001",
      "username": "admin",
      "email": "admin@bmdc.local",
      "fullName": "BMDC Administrator",
      "role": "administrator"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expiresIn": 900
    }
  }
}
```

---

## ✅ Success!

Your BMDC backend is now running! 🎉

**What's Next?**

1. **Add More Tables:** Create trainees, items, lendings tables
2. **Add More Endpoints:** Implement CRUD operations
3. **Add Validation:** Use express-validator
4. **Add Authorization:** Implement RBAC middleware
5. **Add Tests:** Write unit and integration tests

---

## 📚 Full Implementation

For complete implementation with all features, refer to:

1. **`/docs/backend/BACKEND_IMPLEMENTATION_GUIDE.md`**  
   Complete database schema and API endpoints

2. **`/docs/backend/BACKEND_CODE_EXAMPLES.md`**  
   Ready-to-use code examples

3. **`/docs/backend/FRONTEND_INTEGRATION_GUIDE.md`**  
   How to connect React frontend

4. **`/docs/backend/DEPLOYMENT_GUIDE.md`**  
   Production deployment instructions

---

## 🔧 Common Issues

### **Database Connection Failed**
```bash
# Check MySQL is running
sudo systemctl status mysql

# Check credentials
mysql -u bmdc_user -p
```

### **Port Already in Use**
```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>

# Or change port in .env
PORT=5001
```

### **Module Not Found**
```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

---

## 📞 Support

Need help? Check the complete documentation in `/docs/backend/`

---

**🎊 Happy Coding! 🎊**

**📅 Version:** 1.0  
**🗓 Date:** February 18, 2026
