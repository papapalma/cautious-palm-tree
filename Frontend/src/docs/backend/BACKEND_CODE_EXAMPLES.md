# 💻 Backend Code Examples - BMDC System
## Node.js + Express + MySQL Implementation

---

## 📁 File: `src/config/database.js`

```javascript
const mysql = require('mysql2/promise');
require('dotenv').config();

// Create connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

// Test connection
pool.getConnection()
  .then(connection => {
    console.log('✅ MySQL Database connected successfully');
    connection.release();
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  });

module.exports = pool;
```

---

## 📁 File: `src/config/auth.js`

```javascript
require('dotenv').config();

module.exports = {
  jwt: {
    secret: process.env.JWT_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpiration: process.env.JWT_ACCESS_EXPIRATION || '15m',
    refreshExpiration: process.env.JWT_REFRESH_EXPIRATION || '7d',
  },
  bcrypt: {
    rounds: parseInt(process.env.BCRYPT_ROUNDS) || 10,
  },
  security: {
    maxLoginAttempts: parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 5,
    lockoutDuration: 30 * 60 * 1000, // 30 minutes in milliseconds
  },
};
```

---

## 📁 File: `src/middleware/auth.js`

```javascript
const jwt = require('jsonwebtoken');
const { jwt: jwtConfig } = require('../config/auth');

/**
 * Verify JWT token and attach user to request
 */
const authenticateToken = (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required',
      });
    }

    // Verify token
    jwt.verify(token, jwtConfig.secret, (err, user) => {
      if (err) {
        if (err.name === 'TokenExpiredError') {
          return res.status(401).json({
            success: false,
            message: 'Access token expired',
            code: 'TOKEN_EXPIRED',
          });
        }
        return res.status(403).json({
          success: false,
          message: 'Invalid access token',
        });
      }

      // Attach user to request
      req.user = user;
      next();
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Authentication error',
    });
  }
};

/**
 * Generate access token
 */
const generateAccessToken = (payload) => {
  return jwt.sign(payload, jwtConfig.secret, {
    expiresIn: jwtConfig.accessExpiration,
  });
};

/**
 * Generate refresh token
 */
const generateRefreshToken = (payload) => {
  return jwt.sign(
    { ...payload, type: 'refresh' },
    jwtConfig.refreshSecret,
    { expiresIn: jwtConfig.refreshExpiration }
  );
};

/**
 * Verify refresh token
 */
const verifyRefreshToken = (token) => {
  return jwt.verify(token, jwtConfig.refreshSecret);
};

module.exports = {
  authenticateToken,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
};
```

---

## 📁 File: `src/middleware/rbac.js`

```javascript
/**
 * Role-Based Access Control Middleware
 */

const PERMISSIONS = {
  administrator: {
    trainees: ['create', 'read', 'update', 'delete', 'export'],
    items: ['create', 'read', 'update', 'delete', 'export'],
    lendings: ['create', 'read', 'update', 'delete', 'approve', 'export'],
    programs: ['create', 'read', 'update', 'delete', 'export'],
    users: ['create', 'read', 'update', 'delete'],
    reports: ['view_all', 'export'],
    activityLogs: ['read', 'export'],
    anomalies: ['read', 'resolve', 'export'],
    cms: ['read', 'update'],
    settings: ['read', 'update'],
  },
  staff_trainee: {
    trainees: ['create', 'read', 'update', 'delete', 'export'],
    programs: ['read', 'export'],
    lendings: ['read'],
    reports: ['view_trainees'],
    anomalies: ['read', 'resolve'],
    settings: ['read'],
  },
  staff_inventory: {
    items: ['create', 'read', 'update', 'delete', 'export'],
    lendings: ['create', 'read', 'update', 'approve', 'export'],
    reports: ['view_inventory'],
    anomalies: ['read', 'resolve'],
    settings: ['read'],
  },
};

/**
 * Check if user has permission for resource and action
 */
const hasPermission = (role, resource, action) => {
  const rolePermissions = PERMISSIONS[role];
  if (!rolePermissions) return false;

  const resourcePermissions = rolePermissions[resource];
  if (!resourcePermissions) return false;

  return resourcePermissions.includes(action);
};

/**
 * Middleware to check permission
 * Usage: authorize('trainees', 'create')
 */
const authorize = (resource, action) => {
  return (req, res, next) => {
    const { role } = req.user;

    if (!hasPermission(role, resource, action)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action',
        required: `${resource}:${action}`,
      });
    }

    next();
  };
};

/**
 * Check if user is administrator
 */
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'administrator') {
    return res.status(403).json({
      success: false,
      message: 'Administrator access required',
    });
  }
  next();
};

module.exports = {
  authorize,
  isAdmin,
  hasPermission,
  PERMISSIONS,
};
```

---

## 📁 File: `src/middleware/validate.js`

```javascript
const { validationResult } = require('express-validator');

/**
 * Middleware to handle validation errors
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg,
        value: err.value,
      })),
    });
  }
  
  next();
};

module.exports = validate;
```

---

## 📁 File: `src/middleware/errorHandler.js`

```javascript
/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // MySQL errors
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'Duplicate entry. Record already exists.',
    });
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({
      success: false,
      message: 'Referenced record does not exist.',
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token expired',
    });
  }

  // Default error
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
```

---

## 📁 File: `src/middleware/rateLimiter.js`

```javascript
const rateLimit = require('express-rate-limit');

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: {
    success: false,
    message: 'Too many requests, please try again later',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: {
    success: false,
    message: 'Too many login attempts, please try again later',
  },
  skipSuccessfulRequests: true, // Don't count successful requests
});

module.exports = {
  apiLimiter,
  authLimiter,
};
```

---

## 📁 File: `src/controllers/authController.js`

```javascript
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require('../middleware/auth');
const { bcrypt: bcryptConfig, security } = require('../config/auth');
const { logActivity } = require('../services/activityLogger');

/**
 * User Login
 */
exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // Get user from database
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

    // Check if account is locked
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      return res.status(423).json({
        success: false,
        message: 'Account is temporarily locked. Please try again later.',
        lockedUntil: user.locked_until,
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      // Increment failed login attempts
      const failedAttempts = user.failed_login_attempts + 1;
      let lockedUntil = null;

      // Lock account if max attempts reached
      if (failedAttempts >= security.maxLoginAttempts) {
        lockedUntil = new Date(Date.now() + security.lockoutDuration);
      }

      await db.execute(
        'UPDATE users SET failed_login_attempts = ?, locked_until = ? WHERE id = ?',
        [failedAttempts, lockedUntil, user.id]
      );

      return res.status(401).json({
        success: false,
        message: 'Invalid username or password',
        attemptsRemaining: Math.max(0, security.maxLoginAttempts - failedAttempts),
      });
    }

    // Reset failed login attempts and update last login
    await db.execute(
      'UPDATE users SET failed_login_attempts = 0, locked_until = NULL, last_login = NOW() WHERE id = ?',
      [user.id]
    );

    // Generate tokens
    const tokenPayload = {
      userId: user.id,
      username: user.username,
      role: user.role,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Store refresh token in database
    await db.execute(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))',
      [user.id, refreshToken]
    );

    // Log activity
    await logActivity({
      userId: user.id,
      action: 'login',
      entityType: 'user',
      entityId: user.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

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
          expiresIn: 900, // 15 minutes in seconds
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Refresh Access Token
 */
exports.refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token required',
      });
    }

    // Verify refresh token
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token',
      });
    }

    // Check if refresh token exists in database
    const [tokens] = await db.execute(
      'SELECT * FROM refresh_tokens WHERE token = ? AND expires_at > NOW()',
      [refreshToken]
    );

    if (tokens.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token not found or expired',
      });
    }

    // Generate new access token
    const accessToken = generateAccessToken({
      userId: decoded.userId,
      username: decoded.username,
      role: decoded.role,
    });

    res.json({
      success: true,
      data: {
        accessToken,
        expiresIn: 900,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * User Logout
 */
exports.logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const { userId } = req.user;

    // Delete refresh token from database
    if (refreshToken) {
      await db.execute('DELETE FROM refresh_tokens WHERE token = ?', [refreshToken]);
    } else {
      // Delete all refresh tokens for user
      await db.execute('DELETE FROM refresh_tokens WHERE user_id = ?', [userId]);
    }

    // Log activity
    await logActivity({
      userId,
      action: 'logout',
      entityType: 'user',
      entityId: userId,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.json({
      success: true,
      message: 'Logout successful',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Change Password
 */
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const { userId } = req.user;

    // Get user
    const [users] = await db.execute('SELECT * FROM users WHERE id = ?', [userId]);
    const user = users[0];

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(newPassword, bcryptConfig.rounds);

    // Update password
    await db.execute('UPDATE users SET password_hash = ? WHERE id = ?', [
      newPasswordHash,
      userId,
    ]);

    // Delete all refresh tokens (force re-login)
    await db.execute('DELETE FROM refresh_tokens WHERE user_id = ?', [userId]);

    // Log activity
    await logActivity({
      userId,
      action: 'change_password',
      entityType: 'user',
      entityId: userId,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.json({
      success: true,
      message: 'Password changed successfully. Please login again.',
    });
  } catch (error) {
    next(error);
  }
};
```

---

## 📁 File: `src/controllers/traineeController.js`

```javascript
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const { logActivity } = require('../services/activityLogger');
const { generateQRCode } = require('../services/qrService');

/**
 * Get all trainees (with pagination, filtering, search)
 */
exports.getAll = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      program,
      search,
      sortBy = 'created_at',
      sortOrder = 'DESC',
    } = req.query;

    const offset = (page - 1) * limit;

    // Build WHERE clause
    let whereClause = '1=1';
    const params = [];

    if (status) {
      whereClause += ' AND t.status = ?';
      params.push(status);
    }

    if (program) {
      whereClause += ' AND t.program_id = ?';
      params.push(program);
    }

    if (search) {
      whereClause += ` AND (
        t.first_name LIKE ? OR 
        t.last_name LIKE ? OR 
        t.email LIKE ? OR 
        t.trainee_id LIKE ?
      )`;
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }

    // Get total count
    const [countResult] = await db.execute(
      `SELECT COUNT(*) as total FROM trainees t WHERE ${whereClause}`,
      params
    );
    const totalItems = countResult[0].total;

    // Get trainees with pagination
    const query = `
      SELECT 
        t.*,
        p.id as program_id,
        p.title as program_title,
        CONCAT(cu.full_name) as created_by_name,
        CONCAT(uu.full_name) as updated_by_name
      FROM trainees t
      LEFT JOIN programs p ON t.program_id = p.id
      LEFT JOIN users cu ON t.created_by = cu.id
      LEFT JOIN users uu ON t.updated_by = uu.id
      WHERE ${whereClause}
      ORDER BY t.${sortBy} ${sortOrder}
      LIMIT ? OFFSET ?
    `;

    const [trainees] = await db.execute(query, [...params, parseInt(limit), offset]);

    // Format response
    const formattedTrainees = trainees.map(trainee => ({
      id: trainee.id,
      traineeId: trainee.trainee_id,
      firstName: trainee.first_name,
      middleName: trainee.middle_name,
      lastName: trainee.last_name,
      email: trainee.email,
      phone: trainee.phone,
      dateOfBirth: trainee.date_of_birth,
      gender: trainee.gender,
      address: trainee.address,
      city: trainee.city,
      province: trainee.province,
      zipCode: trainee.zip_code,
      emergencyContactName: trainee.emergency_contact_name,
      emergencyContactPhone: trainee.emergency_contact_phone,
      program: trainee.program_id ? {
        id: trainee.program_id,
        title: trainee.program_title,
      } : null,
      enrollmentDate: trainee.enrollment_date,
      completionDate: trainee.completion_date,
      status: trainee.status,
      qrCode: trainee.qr_code,
      photoUrl: trainee.photo_url,
      notes: trainee.notes,
      createdAt: trainee.created_at,
      updatedAt: trainee.updated_at,
    }));

    res.json({
      success: true,
      data: {
        trainees: formattedTrainees,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalItems / limit),
          totalItems,
          itemsPerPage: parseInt(limit),
          hasNext: offset + trainees.length < totalItems,
          hasPrev: page > 1,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single trainee by ID
 */
exports.getById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        t.*,
        p.id as program_id,
        p.title as program_title,
        p.duration_hours as program_duration,
        p.start_date as program_start_date,
        p.end_date as program_end_date
      FROM trainees t
      LEFT JOIN programs p ON t.program_id = p.id
      WHERE t.id = ?
    `;

    const [trainees] = await db.execute(query, [id]);

    if (trainees.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Trainee not found',
      });
    }

    const trainee = trainees[0];

    // Get trainee's lendings
    const [lendings] = await db.execute(
      `SELECT 
        l.*,
        i.name as item_name,
        i.item_code as item_code
      FROM lendings l
      JOIN items i ON l.item_id = i.id
      WHERE l.trainee_id = ?
      ORDER BY l.date_borrowed DESC`,
      [id]
    );

    res.json({
      success: true,
      data: {
        id: trainee.id,
        traineeId: trainee.trainee_id,
        firstName: trainee.first_name,
        middleName: trainee.middle_name,
        lastName: trainee.last_name,
        email: trainee.email,
        phone: trainee.phone,
        dateOfBirth: trainee.date_of_birth,
        gender: trainee.gender,
        address: trainee.address,
        city: trainee.city,
        province: trainee.province,
        zipCode: trainee.zip_code,
        emergencyContactName: trainee.emergency_contact_name,
        emergencyContactPhone: trainee.emergency_contact_phone,
        program: trainee.program_id ? {
          id: trainee.program_id,
          title: trainee.program_title,
          durationHours: trainee.program_duration,
          startDate: trainee.program_start_date,
          endDate: trainee.program_end_date,
        } : null,
        enrollmentDate: trainee.enrollment_date,
        completionDate: trainee.completion_date,
        status: trainee.status,
        qrCode: trainee.qr_code,
        photoUrl: trainee.photo_url,
        notes: trainee.notes,
        lendings: lendings.map(l => ({
          id: l.id,
          lendingCode: l.lending_code,
          item: {
            id: l.item_id,
            name: l.item_name,
            itemCode: l.item_code,
          },
          quantity: l.quantity,
          dateBorrowed: l.date_borrowed,
          expectedReturnDate: l.expected_return_date,
          actualReturnDate: l.actual_return_date,
          status: l.status,
        })),
        createdAt: trainee.created_at,
        updatedAt: trainee.updated_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create new trainee
 */
exports.create = async (req, res, next) => {
  try {
    const {
      firstName,
      middleName,
      lastName,
      email,
      phone,
      dateOfBirth,
      gender,
      address,
      city,
      province,
      zipCode,
      emergencyContactName,
      emergencyContactPhone,
      programId,
      enrollmentDate,
      notes,
    } = req.body;

    const { userId } = req.user;
    const id = uuidv4();

    // Generate trainee ID (BMDC-YYYY-XXXX)
    const year = new Date().getFullYear();
    const [countResult] = await db.execute(
      'SELECT COUNT(*) as count FROM trainees WHERE YEAR(created_at) = ?',
      [year]
    );
    const count = countResult[0].count + 1;
    const traineeId = `BMDC-${year}-${String(count).padStart(4, '0')}`;

    // Generate QR code
    const qrCodeData = JSON.stringify({
      id,
      traineeId,
      name: `${firstName} ${lastName}`,
      type: 'trainee',
    });
    const qrCode = await generateQRCode(qrCodeData);

    // Insert trainee
    const query = `
      INSERT INTO trainees (
        id, trainee_id, first_name, middle_name, last_name,
        email, phone, date_of_birth, gender, address, city, province, zip_code,
        emergency_contact_name, emergency_contact_phone,
        program_id, enrollment_date, qr_code, notes, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    await db.execute(query, [
      id, traineeId, firstName, middleName, lastName,
      email, phone, dateOfBirth, gender, address, city, province, zipCode,
      emergencyContactName, emergencyContactPhone,
      programId, enrollmentDate, qrCode, notes, userId,
    ]);

    // Update program participant count
    if (programId) {
      await db.execute(
        'UPDATE programs SET current_participants = current_participants + 1 WHERE id = ?',
        [programId]
      );
    }

    // Log activity
    await logActivity({
      userId,
      action: 'create',
      entityType: 'trainee',
      entityId: id,
      changes: { after: req.body },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    // Get created trainee
    const [trainees] = await db.execute('SELECT * FROM trainees WHERE id = ?', [id]);
    const trainee = trainees[0];

    res.status(201).json({
      success: true,
      message: 'Trainee created successfully',
      data: {
        id: trainee.id,
        traineeId: trainee.trainee_id,
        firstName: trainee.first_name,
        middleName: trainee.middle_name,
        lastName: trainee.last_name,
        email: trainee.email,
        phone: trainee.phone,
        dateOfBirth: trainee.date_of_birth,
        gender: trainee.gender,
        address: trainee.address,
        city: trainee.city,
        province: trainee.province,
        zipCode: trainee.zip_code,
        emergencyContactName: trainee.emergency_contact_name,
        emergencyContactPhone: trainee.emergency_contact_phone,
        programId: trainee.program_id,
        enrollmentDate: trainee.enrollment_date,
        status: trainee.status,
        qrCode: trainee.qr_code,
        photoUrl: trainee.photo_url,
        notes: trainee.notes,
        createdAt: trainee.created_at,
        updatedAt: trainee.updated_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update trainee
 */
exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;
    const updates = req.body;

    // Get existing trainee
    const [existing] = await db.execute('SELECT * FROM trainees WHERE id = ?', [id]);

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Trainee not found',
      });
    }

    const oldData = existing[0];

    // Build update query dynamically
    const updateFields = [];
    const updateValues = [];

    const fieldMapping = {
      firstName: 'first_name',
      middleName: 'middle_name',
      lastName: 'last_name',
      email: 'email',
      phone: 'phone',
      dateOfBirth: 'date_of_birth',
      gender: 'gender',
      address: 'address',
      city: 'city',
      province: 'province',
      zipCode: 'zip_code',
      emergencyContactName: 'emergency_contact_name',
      emergencyContactPhone: 'emergency_contact_phone',
      programId: 'program_id',
      enrollmentDate: 'enrollment_date',
      completionDate: 'completion_date',
      status: 'status',
      notes: 'notes',
    };

    Object.keys(updates).forEach(key => {
      if (fieldMapping[key]) {
        updateFields.push(`${fieldMapping[key]} = ?`);
        updateValues.push(updates[key]);
      }
    });

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update',
      });
    }

    updateFields.push('updated_by = ?');
    updateValues.push(userId);
    updateValues.push(id);

    const query = `UPDATE trainees SET ${updateFields.join(', ')} WHERE id = ?`;
    await db.execute(query, updateValues);

    // Log activity
    await logActivity({
      userId,
      action: 'update',
      entityType: 'trainee',
      entityId: id,
      changes: {
        before: oldData,
        after: updates,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    // Get updated trainee
    const [trainees] = await db.execute('SELECT * FROM trainees WHERE id = ?', [id]);
    const trainee = trainees[0];

    res.json({
      success: true,
      message: 'Trainee updated successfully',
      data: {
        id: trainee.id,
        traineeId: trainee.trainee_id,
        firstName: trainee.first_name,
        middleName: trainee.middle_name,
        lastName: trainee.last_name,
        email: trainee.email,
        // ... all other fields
        updatedAt: trainee.updated_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete trainee
 */
exports.delete = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;

    // Check if trainee exists
    const [existing] = await db.execute('SELECT * FROM trainees WHERE id = ?', [id]);

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Trainee not found',
      });
    }

    const trainee = existing[0];

    // Delete trainee (cascade will handle lendings)
    await db.execute('DELETE FROM trainees WHERE id = ?', [id]);

    // Update program participant count
    if (trainee.program_id) {
      await db.execute(
        'UPDATE programs SET current_participants = GREATEST(current_participants - 1, 0) WHERE id = ?',
        [trainee.program_id]
      );
    }

    // Log activity
    await logActivity({
      userId,
      action: 'delete',
      entityType: 'trainee',
      entityId: id,
      changes: { before: trainee },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.json({
      success: true,
      message: 'Trainee deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
```

---

## 📁 File: `src/routes/auth.js`

```javascript
const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');

const router = express.Router();

// Validation rules
const loginValidation = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const refreshValidation = [
  body('refreshToken').notEmpty().withMessage('Refresh token is required'),
];

const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain uppercase, lowercase, number, and special character'),
];

// Routes
router.post('/login', authLimiter, loginValidation, validate, authController.login);
router.post('/refresh', refreshValidation, validate, authController.refresh);
router.post('/logout', authenticateToken, authController.logout);
router.post(
  '/change-password',
  authenticateToken,
  changePasswordValidation,
  validate,
  authController.changePassword
);

module.exports = router;
```

---

## 📁 File: `src/routes/trainees.js`

```javascript
const express = require('express');
const { body, param, query } = require('express-validator');
const traineeController = require('../controllers/traineeController');
const { authenticateToken } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const validate = require('../middleware/validate');

const router = express.Router();

// Validation rules
const createValidation = [
  body('firstName').trim().isLength({ min: 1, max: 50 }).withMessage('First name is required'),
  body('lastName').trim().isLength({ min: 1, max: 50 }).withMessage('Last name is required'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Invalid email'),
  body('phone').optional().matches(/^\+63\s?\d{3}\s?\d{3}\s?\d{4}$/).withMessage('Invalid phone'),
  body('dateOfBirth').optional().isISO8601().withMessage('Invalid date'),
  body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
];

const updateValidation = [
  param('id').isUUID().withMessage('Invalid trainee ID'),
  // ... similar to createValidation
];

const idValidation = [
  param('id').isUUID().withMessage('Invalid trainee ID'),
];

// Routes
router.get(
  '/',
  authenticateToken,
  authorize('trainees', 'read'),
  traineeController.getAll
);

router.get(
  '/:id',
  authenticateToken,
  authorize('trainees', 'read'),
  idValidation,
  validate,
  traineeController.getById
);

router.post(
  '/',
  authenticateToken,
  authorize('trainees', 'create'),
  createValidation,
  validate,
  traineeController.create
);

router.put(
  '/:id',
  authenticateToken,
  authorize('trainees', 'update'),
  updateValidation,
  validate,
  traineeController.update
);

router.delete(
  '/:id',
  authenticateToken,
  authorize('trainees', 'delete'),
  idValidation,
  validate,
  traineeController.delete
);

module.exports = router;
```

---

## 📁 File: `src/app.js`

```javascript
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');

// Import routes
const authRoutes = require('./routes/auth');
const traineeRoutes = require('./routes/trainees');
// ... import other routes

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Rate limiting
app.use('/api/', apiLimiter);

// API routes
const apiVersion = process.env.API_VERSION || 'v1';
app.use(`/api/${apiVersion}/auth`, authRoutes);
app.use(`/api/${apiVersion}/trainees`, traineeRoutes);
// ... use other routes

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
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
app.use(errorHandler);

module.exports = app;
```

---

## 📝 Complete Implementation Files Available

This document provides key code examples. For a complete backend implementation, refer to:

1. **Database Schema:** `/docs/backend/BACKEND_IMPLEMENTATION_GUIDE.md`
2. **All Controllers:** Similar pattern to traineeController
3. **Services:** Activity logging, QR code, PDF generation
4. **Sync Service:** Handle offline sync operations

---

**📅 Document Version:** 1.0  
**🗓 Last Updated:** February 18, 2026  
**✅ Status:** Ready for Implementation
