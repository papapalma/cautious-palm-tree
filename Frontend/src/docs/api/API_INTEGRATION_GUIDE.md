# 🚀 BMDC FRONTEND - API INTEGRATION DOCUMENTATION

## 📋 Overview

This document describes the complete API integration setup for the BMDC Management System frontend. All API calls are centralized using **Axios** with proper authentication, error handling, and interceptors.

---

## 📁 Project Structure

```
/services/
├── api.ts                    # Core API configuration & axios instance
├── authService.ts            # Authentication API calls
├── traineeService.ts         # Trainee management API calls
├── inventoryService.ts       # Inventory management API calls
├── lendingService.ts         # Lending/Borrowing API calls
├── programService.ts         # Program management API calls
├── anomalyService.ts         # Data quality anomaly detection API calls
├── activityLogService.ts     # Activity logging API calls
├── reportService.ts          # Reports & analytics API calls
└── index.ts                  # Central export for all services

/env.example                  # Environment variables template
```

---

## ⚙️ Installation

### 1. Install Axios
```bash
npm install axios
# or
yarn add axios
```

### 2. Setup Environment Variables

Copy `/env.example` to `.env.local`:
```bash
cp env.example .env.local
```

Edit `.env.local` with your backend URL:
```env
VITE_API_BASE_URL=http://localhost:3000/api
```

---

## 🔧 Core API Configuration

### **File: `/services/api.ts`**

**Features:**
- ✅ Axios instance with base URL configuration
- ✅ Request interceptor for authentication tokens
- ✅ Response interceptor for error handling
- ✅ Auto token refresh on 401 errors
- ✅ Generic request methods (GET, POST, PUT, PATCH, DELETE)
- ✅ File upload/download support
- ✅ Proper TypeScript types

**Configuration:**
```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const API_VERSION = 'v1';

// Base URL: http://localhost:3000/api/v1
```

**Authentication:**
- Reads `auth_token` from localStorage
- Adds `Authorization: Bearer {token}` header to all requests
- Auto-refreshes token on 401 errors

---

## 📚 Available Services

### 1️⃣ **Authentication Service**
**File:** `/services/authService.ts`

**Methods:**
```typescript
// Login
await authService.login({ email, password });

// Register
await authService.register({ name, email, password, role });

// Logout
await authService.logout();

// Get current user
await authService.getCurrentUser();

// Change password
await authService.changePassword(oldPassword, newPassword);

// Request password reset
await authService.requestPasswordReset(email);

// Reset password
await authService.resetPassword(token, newPassword);

// Check if authenticated
authService.isAuthenticated();

// Get token
authService.getToken();
```

---

### 2️⃣ **Trainee Service**
**File:** `/services/traineeService.ts`

**Methods:**
```typescript
// Get all trainees
await traineeService.getTrainees(filters);

// Get trainee by ID
await traineeService.getTraineeById(id);

// Create trainee
await traineeService.createTrainee(data);

// Update trainee
await traineeService.updateTrainee(id, data);

// Delete trainee
await traineeService.deleteTrainee(id);

// Get statistics
await traineeService.getTraineeStats();

// Export to CSV
await traineeService.exportTrainees(filters);
```

---

### 3️⃣ **Inventory Service**
**File:** `/services/inventoryService.ts`

**Methods:**
```typescript
// Get all items
await inventoryService.getInventoryItems(filters);

// Get item by ID
await inventoryService.getInventoryItemById(id);

// Create item
await inventoryService.createInventoryItem(data);

// Update item
await inventoryService.updateInventoryItem(id, data);

// Delete item
await inventoryService.deleteInventoryItem(id);

// Get statistics
await inventoryService.getInventoryStats();

// Get low stock items
await inventoryService.getLowStockItems();

// Adjust stock
await inventoryService.adjustStock(id, quantity, reason);

// Export to CSV
await inventoryService.exportInventory(filters);
```

---

### 4️⃣ **Lending Service**
**File:** `/services/lendingService.ts`

**Methods:**
```typescript
// Get all lending records
await lendingService.getLendingRecords(filters);

// Get record by ID
await lendingService.getLendingRecordById(id);

// Borrow item
await lendingService.createLendingRecord(data);

// Return item
await lendingService.returnItem(id, data);

// Delete record
await lendingService.deleteLendingRecord(id);

// Get statistics
await lendingService.getLendingStats();

// Get overdue items
await lendingService.getOverdueItems();

// Get trainee history
await lendingService.getTraineeLendingHistory(traineeId);

// Get item history
await lendingService.getItemLendingHistory(itemId);

// Export to CSV
await lendingService.exportLendingRecords(filters);
```

---

### 5️⃣ **Program Service**
**File:** `/services/programService.ts`

**Methods:**
```typescript
// Get all programs
await programService.getPrograms(filters);

// Get program by ID
await programService.getProgramById(id);

// Create program
await programService.createProgram(data);

// Update program
await programService.updateProgram(id, data);

// Delete program
await programService.deleteProgram(id);

// Get statistics
await programService.getProgramStats();

// Get trainees in program
await programService.getProgramTrainees(programId);

// Export to CSV
await programService.exportPrograms(filters);
```

---

### 6️⃣ **Anomaly Detection Service**
**File:** `/services/anomalyService.ts`

**Methods:**
```typescript
// Get all anomalies
await anomalyService.getAnomalies(filters);

// Get anomaly by ID
await anomalyService.getAnomalyById(id);

// Get summary
await anomalyService.getAnomalySummary();

// Resolve anomaly
await anomalyService.resolveAnomaly(id, resolution);

// Reopen anomaly
await anomalyService.reopenAnomaly(id);

// Trigger manual scan
await anomalyService.triggerManualScan();

// Get detection config
await anomalyService.getDetectionConfig();

// Update detection config
await anomalyService.updateDetectionConfig(config);

// Get detection runs
await anomalyService.getDetectionRuns(limit);

// Export to CSV
await anomalyService.exportAnomaliesToCSV(anomalies);

// Dismiss multiple
await anomalyService.dismissAnomalies(ids, reason);

// Auto-resolve
await anomalyService.autoResolveAnomalies(category);
```

---

### 7️⃣ **Activity Log Service**
**File:** `/services/activityLogService.ts`

**Methods:**
```typescript
// Get activity logs
await activityLogService.getActivityLogs(filters);

// Get log by ID
await activityLogService.getActivityLogById(id);

// Create log
await activityLogService.createActivityLog(data);

// Get statistics
await activityLogService.getActivityStats(startDate, endDate);

// Get user activity
await activityLogService.getUserActivity(userId, limit);

// Get entity activity
await activityLogService.getEntityActivity(entityType, entityId);

// Export to CSV
await activityLogService.exportActivityLogs(filters);

// Clear old logs
await activityLogService.clearOldLogs(olderThanDays);
```

---

### 8️⃣ **Report Service**
**File:** `/services/reportService.ts`

**Methods:**
```typescript
// Get dashboard stats
await reportService.getDashboardStats();

// Get trainee report
await reportService.getTraineeReport(filters);

// Get inventory report
await reportService.getInventoryReport(filters);

// Get lending report
await reportService.getLendingReport(filters);

// Get program report
await reportService.getProgramReport(filters);

// Generate comprehensive report
await reportService.generateComprehensiveReport(filters);

// Export to PDF
await reportService.exportReportToPDF(reportType, filters);

// Export to CSV
await reportService.exportReportToCSV(reportType, filters);

// Get activity analytics
await reportService.getActivityAnalytics(filters);

// Schedule report
await reportService.scheduleReport(config);
```

---

## 💡 Usage Examples

### Example 1: Login User
```typescript
import { authService } from './services';

async function handleLogin(email: string, password: string) {
  try {
    const response = await authService.login({ email, password });
    console.log('User logged in:', response.user);
    // Token is automatically stored in localStorage
  } catch (error) {
    console.error('Login failed:', error.message);
  }
}
```

### Example 2: Fetch Trainees with Filters
```typescript
import { traineeService } from './services';

async function fetchTrainees() {
  try {
    const response = await traineeService.getTrainees({
      search: 'John',
      status: 'active',
      page: 1,
      perPage: 10
    });
    
    console.log('Trainees:', response.data);
    console.log('Total:', response.meta?.total);
  } catch (error) {
    console.error('Error:', error.message);
  }
}
```

### Example 3: Create Inventory Item
```typescript
import { inventoryService } from './services';

async function addItem() {
  try {
    const newItem = await inventoryService.createInventoryItem({
      name: 'Laptop Dell XPS 15',
      category: 'Electronics',
      description: 'High-performance laptop',
      totalQuantity: 10,
      unitPrice: 75000,
      location: 'Storage Room A',
      condition: 'New',
      purchaseDate: '2024-01-15'
    });
    
    console.log('Item created:', newItem);
  } catch (error) {
    console.error('Error:', error.message);
  }
}
```

### Example 4: Borrow Item
```typescript
import { lendingService } from './services';

async function borrowItem() {
  try {
    const lending = await lendingService.createLendingRecord({
      traineeId: 'trainee-123',
      itemId: 'item-456',
      quantity: 1,
      borrowedDate: '2024-01-15',
      dueDate: '2024-01-22',
      notes: 'For project presentation'
    });
    
    console.log('Item borrowed:', lending);
  } catch (error) {
    console.error('Error:', error.message);
  }
}
```

### Example 5: Upload File
```typescript
import { api } from './services';

async function uploadFile(file: File) {
  try {
    const response = await api.uploadFile(
      '/upload/document',
      file,
      (progressEvent) => {
        const progress = (progressEvent.loaded / progressEvent.total) * 100;
        console.log(`Upload progress: ${progress}%`);
      }
    );
    
    console.log('File uploaded:', response.data);
  } catch (error) {
    console.error('Upload failed:', error.message);
  }
}
```

### Example 6: Download Report
```typescript
import { reportService } from './services';

async function downloadReport() {
  try {
    await reportService.exportReportToPDF('trainees', {
      startDate: '2024-01-01',
      endDate: '2024-01-31'
    });
    // File will be automatically downloaded
  } catch (error) {
    console.error('Download failed:', error.message);
  }
}
```

### Example 7: Custom API Call
```typescript
import { api } from './services';

async function customApiCall() {
  try {
    // GET request
    const response = await api.get('/custom-endpoint', { param1: 'value' });
    
    // POST request
    const result = await api.post('/custom-endpoint', { 
      data: 'value' 
    });
    
    // With custom headers
    const data = await api.get('/endpoint', {}, {
      headers: { 'X-Custom-Header': 'value' }
    });
  } catch (error) {
    console.error('Error:', error);
  }
}
```

---

## 🔒 Authentication Flow

### 1. Login Process
```
User submits credentials
    ↓
authService.login()
    ↓
API returns token + refreshToken
    ↓
Tokens stored in localStorage
    ↓
All subsequent requests include Authorization header
```

### 2. Token Refresh
```
API request returns 401
    ↓
Interceptor catches error
    ↓
Calls /auth/refresh with refreshToken
    ↓
Gets new token
    ↓
Updates localStorage
    ↓
Retries original request
```

### 3. Logout Process
```
authService.logout()
    ↓
Calls /auth/logout API
    ↓
Clears tokens from localStorage
    ↓
Redirects to login
```

---

## 🛡️ Error Handling

### Automatic Error Handling
The API interceptor automatically handles:
- ✅ **401 Unauthorized** - Auto token refresh
- ✅ **403 Forbidden** - Permission denied
- ✅ **404 Not Found** - Resource not found
- ✅ **500 Server Error** - Server issues
- ✅ **Network Error** - Connection problems

### Manual Error Handling
```typescript
try {
  const data = await traineeService.getTrainees();
} catch (error: any) {
  if (error.status === 404) {
    console.log('Not found');
  } else if (error.status === 403) {
    console.log('Access denied');
  } else {
    console.log('Error:', error.message);
  }
}
```

---

## 📊 API Response Format

### Success Response
```typescript
{
  success: true,
  data: { ... },
  message: "Operation successful",
  meta: {
    page: 1,
    perPage: 10,
    total: 100,
    totalPages: 10
  }
}
```

### Error Response
```typescript
{
  success: false,
  message: "Error message",
  errors: {
    field: ["Error detail"]
  }
}
```

---

## 🔄 Request/Response Interceptors

### Request Interceptor
- Adds authentication token
- Logs requests in development
- Adds custom headers

### Response Interceptor
- Logs responses in development
- Handles errors globally
- Auto-refreshes expired tokens
- Extracts data from response

---

## 🌐 Environment Variables

### Required Variables
```env
VITE_API_BASE_URL=http://localhost:3000/api
```

### Optional Variables
```env
VITE_API_TIMEOUT=30000
VITE_AUTH_TOKEN_KEY=auth_token
VITE_REFRESH_TOKEN_KEY=refresh_token
VITE_USE_MOCK_API=false
```

---

## 📝 TypeScript Support

All services are fully typed:
```typescript
import type { 
  Trainee, 
  CreateTraineeData, 
  TraineeFilters 
} from './services';

const filters: TraineeFilters = {
  search: 'John',
  status: 'active'
};

const trainee: Trainee = await traineeService.getTraineeById('123');
```

---

## 🧪 Testing

### Test with Mock API
Set in `.env.local`:
```env
VITE_USE_MOCK_API=true
```

### Test API Calls
```typescript
import { api } from './services';

// Test connection
async function testConnection() {
  try {
    const response = await api.get('/health');
    console.log('API is healthy:', response);
  } catch (error) {
    console.error('API connection failed:', error);
  }
}
```

---

## 🚀 Deployment Checklist

- [ ] Update `VITE_API_BASE_URL` in production `.env`
- [ ] Set `VITE_APP_ENV=production`
- [ ] Disable development logging
- [ ] Test all API endpoints
- [ ] Verify authentication flow
- [ ] Test file uploads/downloads
- [ ] Check error handling
- [ ] Verify CORS configuration

---

## ✅ Status

**Frontend API Integration:** ✅ **COMPLETE**

- ✅ Axios installed and configured
- ✅ Central API service created
- ✅ All 8 service modules implemented
- ✅ TypeScript types defined
- ✅ Error handling configured
- ✅ Authentication flow implemented
- ✅ File upload/download support
- ✅ Environment variables configured
- ✅ Request/Response interceptors
- ✅ Auto token refresh
- ✅ Comprehensive documentation

**Ready for backend integration!** 🚀

---

**Location:** `/docs/api/API_INTEGRATION_GUIDE.md`  
**Last Updated:** January 2025

**END OF DOCUMENTATION**
