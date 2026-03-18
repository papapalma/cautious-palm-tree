# 🚀 Deployment Guide - BMDC System
## Production Deployment for Node.js Backend + React Frontend

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Database Setup (MySQL)](#database-setup)
3. [Backend Deployment](#backend-deployment)
4. [Frontend Deployment](#frontend-deployment)
5. [Domain & SSL Configuration](#domain--ssl)
6. [Monitoring & Maintenance](#monitoring)
7. [Backup Strategy](#backup-strategy)

---

## 🛠 Prerequisites

### **Server Requirements**

**Minimum Specifications:**
```
CPU: 2 cores
RAM: 4 GB
Storage: 50 GB SSD
OS: Ubuntu 22.04 LTS (recommended)
```

**Recommended Specifications:**
```
CPU: 4 cores
RAM: 8 GB
Storage: 100 GB SSD
OS: Ubuntu 22.04 LTS
```

### **Software to Install**

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18 LTS
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version  # Should show v18.x.x
npm --version

# Install MySQL 8.0
sudo apt install -y mysql-server

# Secure MySQL installation
sudo mysql_secure_installation

# Install PM2 (Process Manager)
sudo npm install -g pm2

# Install Nginx (Reverse Proxy)
sudo apt install -y nginx

# Install Certbot (SSL Certificates)
sudo apt install -y certbot python3-certbot-nginx

# Install Git
sudo apt install -y git
```

---

## 🗄 Database Setup

### **1. Create MySQL Database & User**

```bash
# Login to MySQL
sudo mysql -u root -p

# Execute SQL commands
```

```sql
-- Create database
CREATE DATABASE bmdc_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create user
CREATE USER 'bmdc_user'@'localhost' IDENTIFIED BY 'YOUR_SECURE_PASSWORD_HERE';

-- Grant privileges
GRANT ALL PRIVILEGES ON bmdc_db.* TO 'bmdc_user'@'localhost';
FLUSH PRIVILEGES;

-- Exit MySQL
EXIT;
```

### **2. Import Database Schema**

```bash
# Create schema file
nano /tmp/schema.sql
```

Copy all CREATE TABLE statements from the backend documentation, then:

```bash
# Import schema
mysql -u bmdc_user -p bmdc_db < /tmp/schema.sql

# Verify tables created
mysql -u bmdc_user -p bmdc_db -e "SHOW TABLES;"
```

### **3. Insert Seed Data**

```bash
# Create seeds file
nano /tmp/seeds.sql
```

```sql
-- Hash passwords using bcrypt online tool or Node.js
-- Password: Admin@123
-- Hash: $2a$10$rZ5Mh0vQQXMQh4kpxh4kWO1q8pqpUQRXZXXXXXXXXXXXXXXXX

INSERT INTO users (id, username, email, password_hash, full_name, role) VALUES
('admin-001', 'admin', 'admin@bmdc.local', '$2a$10$YOUR_HASHED_PASSWORD', 'BMDC Administrator', 'administrator'),
('staff-001', 'staff_trainee', 'trainee.manager@bmdc.local', '$2a$10$YOUR_HASHED_PASSWORD', 'Trainee Manager', 'staff_trainee'),
('staff-002', 'staff_inventory', 'inventory.manager@bmdc.local', '$2a$10$YOUR_HASHED_PASSWORD', 'Inventory Manager', 'staff_inventory');

-- CMS Settings
INSERT INTO cms_settings (id, setting_key, setting_value) VALUES
(UUID(), 'site_name', '{"value": "Bongabong Manpower Development Center"}'),
(UUID(), 'site_tagline', '{"value": "Empowering Communities Through Quality Training"}'),
(UUID(), 'hero_title', '{"value": "Transform Your Future with BMDC"}'),
(UUID(), 'contact_email', '{"value": "info@bmdc.gov.ph"}'),
(UUID(), 'contact_phone', '{"value": "+63 123 456 7890"}');
```

```bash
# Import seeds
mysql -u bmdc_user -p bmdc_db < /tmp/seeds.sql
```

### **4. Configure MySQL for Production**

```bash
# Edit MySQL configuration
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
```

Add/Update:
```ini
[mysqld]
# Performance
max_connections = 200
innodb_buffer_pool_size = 1G
innodb_log_file_size = 256M

# Character set
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci

# Logging
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow-query.log
long_query_time = 2
```

```bash
# Restart MySQL
sudo systemctl restart mysql
```

---

## 🔧 Backend Deployment

### **1. Clone Repository**

```bash
# Create app directory
sudo mkdir -p /var/www/bmdc
sudo chown $USER:$USER /var/www/bmdc

# Clone backend
cd /var/www/bmdc
git clone <your-backend-repo-url> backend
cd backend
```

### **2. Install Dependencies**

```bash
npm install --production
```

### **3. Create Environment File**

```bash
nano .env
```

```env
# Server
NODE_ENV=production
PORT=5000
API_VERSION=v1

# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=bmdc_db
DB_USER=bmdc_user
DB_PASSWORD=YOUR_SECURE_PASSWORD_HERE

# JWT Secrets (Generate using: openssl rand -base64 32)
JWT_SECRET=YOUR_JWT_SECRET_HERE_MIN_32_CHARS
JWT_REFRESH_SECRET=YOUR_REFRESH_SECRET_HERE_MIN_32_CHARS
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# Security
BCRYPT_ROUNDS=10
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_DURATION=30m

# Rate Limiting
RATE_LIMIT_WINDOW=15m
RATE_LIMIT_MAX_REQUESTS=100

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Frontend URL
FRONTEND_URL=https://bmdc.yourdomain.com

# Email (Optional - Configure with your SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@bmdc.gov.ph

# Logging
LOG_LEVEL=info
```

### **4. Create Upload Directories**

```bash
mkdir -p uploads/images
mkdir -p uploads/documents
mkdir -p logs

# Set permissions
chmod 755 uploads
chmod 755 logs
```

### **5. Start with PM2**

```bash
# Create PM2 ecosystem file
nano ecosystem.config.js
```

```javascript
module.exports = {
  apps: [{
    name: 'bmdc-backend',
    script: './server.js',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: './logs/error.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    max_memory_restart: '500M',
    autorestart: true,
    watch: false
  }]
};
```

```bash
# Start application
pm2 start ecosystem.config.js

# Save PM2 process list
pm2 save

# Setup PM2 startup script
pm2 startup systemd
# Run the command it outputs

# Check status
pm2 status
pm2 logs bmdc-backend
```

---

## 🎨 Frontend Deployment

### **1. Build Frontend**

```bash
cd /var/www/bmdc
git clone <your-frontend-repo-url> frontend
cd frontend

# Install dependencies
npm install

# Create production environment file
nano .env.production
```

```env
VITE_API_URL=https://api.bmdc.yourdomain.com/api/v1
VITE_APP_NAME=BMDC System
VITE_APP_VERSION=2.0
VITE_ENABLE_OFFLINE_MODE=true
VITE_ENABLE_PWA=true
```

```bash
# Build for production
npm run build

# The build output will be in 'dist' folder
```

### **2. Copy to Web Root**

```bash
# Create web directory
sudo mkdir -p /var/www/bmdc-app

# Copy built files
sudo cp -r dist/* /var/www/bmdc-app/

# Set permissions
sudo chown -R www-data:www-data /var/www/bmdc-app
sudo chmod -R 755 /var/www/bmdc-app
```

---

## 🌐 Nginx Configuration

### **1. Backend API Configuration**

```bash
sudo nano /etc/nginx/sites-available/bmdc-backend
```

```nginx
server {
    listen 80;
    server_name api.bmdc.yourdomain.com;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Proxy to Node.js backend
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # File uploads
    client_max_body_size 10M;

    # Logging
    access_log /var/log/nginx/bmdc-api-access.log;
    error_log /var/log/nginx/bmdc-api-error.log;
}
```

### **2. Frontend Configuration**

```bash
sudo nano /etc/nginx/sites-available/bmdc-frontend
```

```nginx
server {
    listen 80;
    server_name bmdc.yourdomain.com www.bmdc.yourdomain.com;

    root /var/www/bmdc-app;
    index index.html;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' https: data: 'unsafe-inline' 'unsafe-eval';" always;

    # PWA Support
    location /manifest.json {
        add_header Cache-Control "public, max-age=604800";
    }

    location /sw.js {
        add_header Cache-Control "no-cache";
    }

    location /icons/ {
        add_header Cache-Control "public, max-age=604800";
    }

    # React Router - SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Static assets caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json application/javascript;

    # Logging
    access_log /var/log/nginx/bmdc-app-access.log;
    error_log /var/log/nginx/bmdc-app-error.log;
}
```

### **3. Enable Sites**

```bash
# Enable configurations
sudo ln -s /etc/nginx/sites-available/bmdc-backend /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/bmdc-frontend /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

---

## 🔒 SSL Configuration (Let's Encrypt)

### **1. Obtain SSL Certificates**

```bash
# For API subdomain
sudo certbot --nginx -d api.bmdc.yourdomain.com

# For main domain and www
sudo certbot --nginx -d bmdc.yourdomain.com -d www.bmdc.yourdomain.com
```

Follow the prompts:
- Enter email address
- Agree to terms
- Choose to redirect HTTP to HTTPS (option 2)

### **2. Auto-renewal Setup**

```bash
# Test renewal
sudo certbot renew --dry-run

# Certbot auto-renewal is already set up via systemd timer
# Verify it's enabled
sudo systemctl status certbot.timer
```

### **3. Update Frontend Environment**

After SSL is configured, update frontend `.env.production`:

```env
VITE_API_URL=https://api.bmdc.yourdomain.com/api/v1
```

Rebuild and redeploy frontend.

---

## 📊 Monitoring & Maintenance

### **1. PM2 Monitoring**

```bash
# View PM2 dashboard
pm2 monit

# View logs in real-time
pm2 logs bmdc-backend --lines 100

# View app status
pm2 status

# Restart app
pm2 restart bmdc-backend

# Stop app
pm2 stop bmdc-backend
```

### **2. MySQL Monitoring**

```bash
# Check MySQL status
sudo systemctl status mysql

# Monitor MySQL processes
mysql -u bmdc_user -p -e "SHOW PROCESSLIST;"

# Check database size
mysql -u bmdc_user -p bmdc_db -e "
SELECT 
    table_schema AS 'Database',
    ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS 'Size (MB)'
FROM information_schema.tables
WHERE table_schema = 'bmdc_db';
"

# Check slow queries
sudo tail -f /var/log/mysql/slow-query.log
```

### **3. Nginx Monitoring**

```bash
# Check Nginx status
sudo systemctl status nginx

# View access logs
sudo tail -f /var/log/nginx/bmdc-app-access.log
sudo tail -f /var/log/nginx/bmdc-api-access.log

# View error logs
sudo tail -f /var/log/nginx/bmdc-app-error.log
sudo tail -f /var/log/nginx/bmdc-api-error.log

# Check Nginx connections
sudo ss -tlnp | grep nginx
```

### **4. Server Resources**

```bash
# Check disk space
df -h

# Check memory usage
free -h

# Check CPU usage
top

# Check system load
uptime
```

---

## 💾 Backup Strategy

### **1. Database Backup**

Create backup script:

```bash
sudo nano /usr/local/bin/backup-bmdc-db.sh
```

```bash
#!/bin/bash

# Configuration
DB_NAME="bmdc_db"
DB_USER="bmdc_user"
DB_PASS="YOUR_PASSWORD"
BACKUP_DIR="/var/backups/bmdc"
DATE=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/bmdc_db_$DATE.sql.gz"

# Create backup directory
mkdir -p $BACKUP_DIR

# Create backup
mysqldump -u $DB_USER -p$DB_PASS $DB_NAME | gzip > $BACKUP_FILE

# Delete backups older than 30 days
find $BACKUP_DIR -name "bmdc_db_*.sql.gz" -mtime +30 -delete

echo "Backup completed: $BACKUP_FILE"
```

```bash
# Make executable
sudo chmod +x /usr/local/bin/backup-bmdc-db.sh

# Test backup
sudo /usr/local/bin/backup-bmdc-db.sh
```

### **2. Schedule Automatic Backups**

```bash
# Edit crontab
sudo crontab -e
```

Add:
```cron
# Daily backup at 2 AM
0 2 * * * /usr/local/bin/backup-bmdc-db.sh

# Weekly full backup (database + files) on Sunday at 3 AM
0 3 * * 0 tar -czf /var/backups/bmdc/full_backup_$(date +\%Y\%m\%d).tar.gz /var/www/bmdc /var/backups/bmdc/bmdc_db_*.sql.gz
```

### **3. Restore from Backup**

```bash
# List backups
ls -lh /var/backups/bmdc/

# Restore database
gunzip < /var/backups/bmdc/bmdc_db_YYYYMMDD_HHMMSS.sql.gz | mysql -u bmdc_user -p bmdc_db
```

---

## 🔄 Updates & Maintenance

### **1. Update Backend**

```bash
cd /var/www/bmdc/backend

# Pull latest code
git pull origin main

# Install dependencies
npm install --production

# Restart application
pm2 restart bmdc-backend

# Check logs
pm2 logs bmdc-backend --lines 50
```

### **2. Update Frontend**

```bash
cd /var/www/bmdc/frontend

# Pull latest code
git pull origin main

# Install dependencies
npm install

# Build
npm run build

# Deploy
sudo cp -r dist/* /var/www/bmdc-app/
sudo chown -R www-data:www-data /var/www/bmdc-app

# Clear browser cache (optional)
# Users may need to hard refresh (Ctrl+Shift+R)
```

### **3. Database Migrations**

```bash
# If schema changes are needed
mysql -u bmdc_user -p bmdc_db < migration.sql
```

---

## 🛡️ Security Checklist

```
☐ MySQL root password set
☐ Database user has limited privileges
☐ Firewall configured (UFW)
☐ SSH key-based authentication
☐ Regular security updates
☐ SSL certificates configured
☐ Environment variables secured
☐ File permissions correct
☐ Backups automated
☐ Monitoring configured
☐ Logs rotation configured
☐ Rate limiting enabled
☐ CORS properly configured
☐ Security headers set
```

### **Configure Firewall**

```bash
# Enable UFW
sudo ufw enable

# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow MySQL (only if remote access needed)
# sudo ufw allow 3306/tcp

# Check status
sudo ufw status
```

---

## 📝 Post-Deployment Checklist

```
☐ Backend server running (pm2 status)
☐ Frontend accessible (https://bmdc.yourdomain.com)
☐ API accessible (https://api.bmdc.yourdomain.com)
☐ SSL certificates valid
☐ Database connected
☐ Login working
☐ CRUD operations working
☐ File uploads working
☐ PWA installable
☐ Offline mode working
☐ Email notifications working (if configured)
☐ Backups scheduled
☐ Monitoring configured
☐ Documentation updated
☐ Team trained
```

---

## 🆘 Troubleshooting

### **Backend Not Starting**

```bash
# Check logs
pm2 logs bmdc-backend --err

# Check environment variables
pm2 env 0

# Test database connection
mysql -u bmdc_user -p bmdc_db -e "SELECT 1;"

# Check port availability
sudo netstat -tulpn | grep :5000
```

### **Frontend Not Loading**

```bash
# Check Nginx error logs
sudo tail -f /var/log/nginx/bmdc-app-error.log

# Test Nginx configuration
sudo nginx -t

# Check file permissions
ls -la /var/www/bmdc-app

# Verify DNS
nslookup bmdc.yourdomain.com
```

### **SSL Issues**

```bash
# Check certificate
sudo certbot certificates

# Renew manually
sudo certbot renew --force-renewal

# Check Nginx SSL configuration
sudo nginx -t
```

### **Database Connection Issues**

```bash
# Check MySQL status
sudo systemctl status mysql

# Check MySQL logs
sudo tail -f /var/log/mysql/error.log

# Test connection
mysql -u bmdc_user -p -h localhost bmdc_db
```

---

## 🎉 Deployment Complete!

Your BMDC System is now deployed and running in production!

**Access URLs:**
- **Frontend:** https://bmdc.yourdomain.com
- **API:** https://api.bmdc.yourdomain.com
- **Admin Login:** admin / Admin@123 (Change immediately!)

**Next Steps:**
1. Change default passwords
2. Configure email notifications
3. Test all features
4. Train users
5. Monitor system health

---

**📅 Document Version:** 1.0  
**🗓 Last Updated:** February 18, 2026  
**✅ Status:** Complete & Ready for Deployment
