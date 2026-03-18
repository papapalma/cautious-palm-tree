# 🔄 Frontend Integration Guide
## Connecting BMDC Frontend to Node.js Backend

---

## 📋 Overview

This guide explains how to update the BMDC frontend (React) to work with the real Node.js + MySQL backend instead of mock data.

---

## ⚙️ Configuration

### **1. Update API Base URL**

Create/Update `/src/config/api.ts`:

```typescript
// API Configuration
export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  timeout: 30000,
  withCredentials: true,
};

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  login: '/auth/login',
  logout: '/auth/logout',
  refresh: '/auth/refresh',
  changePassword: '/auth/change-password',
  
  // Trainees
  trainees: '/trainees',
  trainee: (id: string) => `/trainees/${id}`,
  traineePhoto: (id: string) => `/trainees/${id}/photo`,
  
  // Items
  items: '/items',
  item: (id: string) => `/items/${id}`,
  itemPhoto: (id: string) => `/items/${id}/photo`,
  
  // Lendings
  lendings: '/lendings',
  lending: (id: string) => `/lendings/${id}`,
  lendingReturn: (id: string) => `/lendings/${id}/return`,
  
  // Programs
  programs: '/programs',
  program: (id: string) => `/programs/${id}`,
  
  // Reports
  dashboardStats: '/reports/dashboard',
  traineeReport: '/reports/trainees',
  inventoryReport: '/reports/inventory',
  lendingReport: '/reports/lendings',
  
  // Activity Logs
  activityLogs: '/activities',
  
  // Anomalies
  anomalies: '/anomalies',
  anomalyResolve: (id: string) => `/anomalies/${id}/resolve`,
  
  // CMS
  cmsSettings: '/cms/settings',
  
  // Sync
  syncBatch: '/sync/batch',
};
```

---

### **2. Update Environment Variables**

Create `.env.local`:

```env
# API Configuration
VITE_API_URL=http://localhost:5000/api/v1

# Frontend Configuration
VITE_APP_NAME=BMDC System
VITE_APP_VERSION=2.0

# Feature Flags
VITE_ENABLE_OFFLINE_MODE=true
VITE_ENABLE_PWA=true
```

---

## 🔐 Update Auth Service

Update `/services/authService.ts`:

```typescript
import axios from 'axios';
import { API_CONFIG, API_ENDPOINTS } from '../config/api';

// Create axios instance
const api = axios.create(API_CONFIG);

// Request interceptor - Add access token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - Handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not already retrying
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        // Refresh the token
        const response = await axios.post(
          `${API_CONFIG.baseURL}${API_ENDPOINTS.refresh}`,
          { refreshToken }
        );

        const { accessToken } = response.data.data;
        localStorage.setItem('accessToken', accessToken);

        // Retry original request
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed - logout user
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth Service
export const authService = {
  async login(username: string, password: string) {
    const response = await api.post(API_ENDPOINTS.login, {
      username,
      password,
    });

    const { user, tokens } = response.data.data;

    // Store tokens and user
    localStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken);
    localStorage.setItem('user', JSON.stringify(user));

    return response.data;
  },

  async logout() {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      await api.post(API_ENDPOINTS.logout, { refreshToken });
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  },

  async changePassword(currentPassword: string, newPassword: string) {
    const response = await api.post(API_ENDPOINTS.changePassword, {
      currentPassword,
      newPassword,
    });
    return response.data;
  },

  getCurrentUser() {
    const userJson = localStorage.getItem('user');
    return userJson ? JSON.parse(userJson) : null;
  },

  isAuthenticated() {
    return !!localStorage.getItem('accessToken');
  },
};

export { api };
```

---

## 👥 Update Trainee Service

Update `/services/traineeService.ts`:

```typescript
import { api } from './authService';
import { API_ENDPOINTS } from '../config/api';
import { offlineManager } from '../utils/offlineManager';
import { STORES } from '../utils/offlineDB';

export interface Trainee {
  id: string;
  traineeId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  address?: string;
  city?: string;
  province?: string;
  zipCode?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  program?: {
    id: string;
    title: string;
  };
  enrollmentDate?: string;
  completionDate?: string;
  status: 'active' | 'completed' | 'dropped' | 'suspended';
  qrCode?: string;
  photoUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export const traineeService = {
  // Get all trainees with offline support
  async getAll(params?: {
    page?: number;
    limit?: number;
    status?: string;
    program?: string;
    search?: string;
  }) {
    return offlineManager.fetchWithOfflineSupport(
      STORES.TRAINEES,
      async () => {
        const response = await api.get(API_ENDPOINTS.trainees, { params });
        return response.data.data.trainees;
      }
    );
  },

  // Get single trainee
  async getById(id: string) {
    return offlineManager.getWithOfflineSupport(
      STORES.TRAINEES,
      id,
      async (id) => {
        const response = await api.get(API_ENDPOINTS.trainee(id));
        return response.data.data;
      }
    );
  },

  // Create trainee with offline support
  async create(trainee: Partial<Trainee>) {
    return offlineManager.createWithOfflineSupport(
      STORES.TRAINEES,
      { ...trainee, id: crypto.randomUUID() } as Trainee,
      async (data) => {
        const response = await api.post(API_ENDPOINTS.trainees, data);
        return response.data.data;
      }
    );
  },

  // Update trainee with offline support
  async update(id: string, updates: Partial<Trainee>) {
    return offlineManager.updateWithOfflineSupport(
      STORES.TRAINEES,
      { id, ...updates } as Trainee,
      async (data) => {
        const response = await api.put(API_ENDPOINTS.trainee(id), data);
        return response.data.data;
      }
    );
  },

  // Delete trainee with offline support
  async delete(id: string) {
    return offlineManager.deleteWithOfflineSupport(
      STORES.TRAINEES,
      id,
      async (id) => {
        await api.delete(API_ENDPOINTS.trainee(id));
      }
    );
  },

  // Upload photo (online only)
  async uploadPhoto(id: string, file: File) {
    const formData = new FormData();
    formData.append('photo', file);

    const response = await api.post(API_ENDPOINTS.traineePhoto(id), formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.data;
  },

  // Export trainees (online only)
  async export(format: 'pdf' | 'excel' | 'csv', filters?: any) {
    const response = await api.get(API_ENDPOINTS.trainees, {
      params: { ...filters, export: format },
      responseType: 'blob',
    });

    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `trainees-${Date.now()}.${format}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  },
};
```

---

## 📦 Update Item Service

Similar pattern for `/services/inventoryService.ts`:

```typescript
import { api } from './authService';
import { API_ENDPOINTS } from '../config/api';
import { offlineManager } from '../utils/offlineManager';
import { STORES } from '../utils/offlineDB';

export interface Item {
  id: string;
  itemCode: string;
  name: string;
  description?: string;
  category: string;
  quantity: number;
  unit?: string;
  location?: string;
  conditionStatus: 'excellent' | 'good' | 'fair' | 'poor' | 'damaged';
  acquisitionDate?: string;
  acquisitionCost?: number;
  currentValue?: number;
  status: 'available' | 'in_use' | 'maintenance' | 'retired';
  qrCode?: string;
  photoUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export const itemService = {
  async getAll(params?: any) {
    return offlineManager.fetchWithOfflineSupport(
      STORES.ITEMS,
      async () => {
        const response = await api.get(API_ENDPOINTS.items, { params });
        return response.data.data.items;
      }
    );
  },

  async getById(id: string) {
    return offlineManager.getWithOfflineSupport(STORES.ITEMS, id, async (id) => {
      const response = await api.get(API_ENDPOINTS.item(id));
      return response.data.data;
    });
  },

  async create(item: Partial<Item>) {
    return offlineManager.createWithOfflineSupport(
      STORES.ITEMS,
      { ...item, id: crypto.randomUUID() } as Item,
      async (data) => {
        const response = await api.post(API_ENDPOINTS.items, data);
        return response.data.data;
      }
    );
  },

  async update(id: string, updates: Partial<Item>) {
    return offlineManager.updateWithOfflineSupport(
      STORES.ITEMS,
      { id, ...updates } as Item,
      async (data) => {
        const response = await api.put(API_ENDPOINTS.item(id), data);
        return response.data.data;
      }
    );
  },

  async delete(id: string) {
    return offlineManager.deleteWithOfflineSupport(STORES.ITEMS, id, async (id) => {
      await api.delete(API_ENDPOINTS.item(id));
    });
  },
};
```

---

## 🔄 Update Lending Service

Update `/services/lendingService.ts`:

```typescript
import { api } from './authService';
import { API_ENDPOINTS } from '../config/api';
import { offlineManager } from '../utils/offlineManager';
import { STORES } from '../utils/offlineDB';

export interface Lending {
  id: string;
  lendingCode: string;
  traineeId: string;
  itemId: string;
  quantity: number;
  purpose?: string;
  dateBorrowed: string;
  expectedReturnDate: string;
  actualReturnDate?: string;
  status: 'active' | 'returned' | 'overdue' | 'lost' | 'damaged';
  conditionOnBorrow: 'excellent' | 'good' | 'fair' | 'poor';
  conditionOnReturn?: 'excellent' | 'good' | 'fair' | 'poor';
  notes?: string;
  penaltyAmount?: number;
  penaltyPaid?: boolean;
  createdAt: string;
  updatedAt: string;
}

export const lendingService = {
  async getAll(params?: any) {
    return offlineManager.fetchWithOfflineSupport(
      STORES.LENDINGS,
      async () => {
        const response = await api.get(API_ENDPOINTS.lendings, { params });
        return response.data.data.lendings;
      }
    );
  },

  async getById(id: string) {
    return offlineManager.getWithOfflineSupport(STORES.LENDINGS, id, async (id) => {
      const response = await api.get(API_ENDPOINTS.lending(id));
      return response.data.data;
    });
  },

  async create(lending: Partial<Lending>) {
    return offlineManager.createWithOfflineSupport(
      STORES.LENDINGS,
      { ...lending, id: crypto.randomUUID() } as Lending,
      async (data) => {
        const response = await api.post(API_ENDPOINTS.lendings, data);
        return response.data.data;
      }
    );
  },

  async processReturn(id: string, returnData: {
    actualReturnDate: string;
    conditionOnReturn: string;
    notes?: string;
    penaltyAmount?: number;
  }) {
    return offlineManager.updateWithOfflineSupport(
      STORES.LENDINGS,
      { id, ...returnData, status: 'returned' } as Lending,
      async (data) => {
        const response = await api.put(API_ENDPOINTS.lendingReturn(id), data);
        return response.data.data;
      }
    );
  },

  async delete(id: string) {
    return offlineManager.deleteWithOfflineSupport(STORES.LENDINGS, id, async (id) => {
      await api.delete(API_ENDPOINTS.lending(id));
    });
  },
};
```

---

## 📊 Update Report Service

Update `/services/reportService.ts`:

```typescript
import { api } from './authService';
import { API_ENDPOINTS } from '../config/api';

export const reportService = {
  async getDashboardStats() {
    const response = await api.get(API_ENDPOINTS.dashboardStats);
    return response.data.data;
  },

  async getTraineeReport(params?: {
    startDate?: string;
    endDate?: string;
    program?: string;
    status?: string;
    format?: 'json' | 'pdf' | 'excel';
  }) {
    if (params?.format && params.format !== 'json') {
      // Download file
      const response = await api.get(API_ENDPOINTS.traineeReport, {
        params,
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `trainee-report-${Date.now()}.${params.format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } else {
      const response = await api.get(API_ENDPOINTS.traineeReport, { params });
      return response.data.data;
    }
  },

  async getInventoryReport(params?: any) {
    const response = await api.get(API_ENDPOINTS.inventoryReport, { params });
    return response.data.data;
  },

  async getLendingReport(params?: any) {
    const response = await api.get(API_ENDPOINTS.lendingReport, { params });
    return response.data.data;
  },
};
```

---

## 🔄 Update Offline Sync Manager

Update `/utils/offlineManager.ts` to use real API:

```typescript
// Add sync with backend
export async function syncWithBackend(): Promise<void> {
  if (!navigator.onLine) {
    console.log('⚠️ Cannot sync: Offline');
    return;
  }

  const pendingOperations = await getPendingSync();

  if (pendingOperations.length === 0) {
    console.log('✅ No pending operations to sync');
    return;
  }

  try {
    // Prepare batch sync request
    const operations = pendingOperations.map(op => ({
      id: op.id,
      type: op.type,
      entity: op.storeName,
      entityId: op.data.id,
      data: op.data,
      timestamp: new Date(op.timestamp).toISOString(),
    }));

    // Send batch to backend
    const response = await api.post(API_ENDPOINTS.syncBatch, {
      operations,
    });

    const { results } = response.data.data;

    // Process results
    for (const result of results) {
      if (result.status === 'success') {
        await removePendingSync(result.id);
        
        // Update local ID with server ID if created
        if (result.serverId) {
          const operation = pendingOperations.find(op => op.id === result.id);
          if (operation && operation.type === 'create') {
            // Update local record with server ID
            const localData = await getItem(operation.storeName, operation.data.id);
            if (localData) {
              await deleteItem(operation.storeName, operation.data.id);
              await updateItem(operation.storeName, {
                ...localData,
                id: result.serverId,
              });
            }
          }
        }
      } else if (result.status === 'conflict') {
        // Handle conflict
        toast.warning('Sync conflict detected', {
          description: 'Some changes could not be synced automatically',
        });
      }
    }

    toast.success(`Synced ${results.filter(r => r.status === 'success').length} changes`);
  } catch (error) {
    console.error('❌ Sync failed:', error);
    toast.error('Sync failed', {
      description: 'Will retry later',
    });
  }
}
```

---

## ✅ Testing the Integration

### **1. Start Backend Server**
```bash
cd bmdc-backend
npm run dev
```

### **2. Update Frontend .env**
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### **3. Test Login**
```typescript
// Should connect to real backend
await authService.login('admin', 'Admin@123');
```

### **4. Test CRUD Operations**
```typescript
// Create trainee - should save to MySQL
const trainee = await traineeService.create({
  firstName: 'John',
  lastName: 'Doe',
  // ...
});

// Update trainee
await traineeService.update(trainee.id, {
  phone: '+63 912 345 6789',
});

// Delete trainee
await traineeService.delete(trainee.id);
```

### **5. Test Offline Mode**
```typescript
// Go offline
// Create/update trainee
// Come back online
// Should auto-sync with backend
```

---

## 🔧 Troubleshooting

### **CORS Issues**
```javascript
// Backend: src/app.js
app.use(cors({
  origin: 'http://localhost:3000', // Frontend URL
  credentials: true,
}));
```

### **Token Refresh Not Working**
```typescript
// Check axios interceptors in authService.ts
// Verify refreshToken is stored correctly
// Check backend refresh endpoint
```

### **Offline Sync Not Working**
```typescript
// Check network detection
console.log('Online:', navigator.onLine);

// Check pending operations
const pending = await offlineManager.getPendingSyncCount();
console.log('Pending operations:', pending);

// Manual sync
await syncWithBackend();
```

---

## 📚 Next Steps

1. ✅ Update all service files to use real API
2. ✅ Test authentication flow
3. ✅ Test CRUD operations
4. ✅ Test offline sync
5. ✅ Test file uploads
6. ✅ Test report generation
7. ✅ Deploy frontend & backend
8. ✅ Configure production URLs

---

**📅 Document Version:** 1.0  
**🗓 Last Updated:** February 18, 2026  
**✅ Status:** Ready for Integration
