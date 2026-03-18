# BMDC Supabase Implementation Guide - Part 2
## React Hooks, Real-time Updates & Frontend Integration

---

## 📋 Continuing from Part 1

This guide continues from the Supabase setup and database schema creation in Part 1.

---

## 🎣 React Hooks Implementation

### **Custom Hook Pattern**

All data fetching will use React Query for caching, real-time updates, and optimistic updates.

#### **Install React Query**

```bash
npm install @tanstack/react-query
```

#### **Setup Query Client**

```typescript
// src/lib/queryClient.ts

import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      cacheTime: 1000 * 60 * 10, // 10 minutes
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      retry: 1,
    },
    mutations: {
      retry: 1,
    },
  },
});
```

#### **Update App.tsx**

```typescript
// src/App.tsx

import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from './lib/queryClient';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            {/* ... routes ... */}
          </BrowserRouter>
          <Toaster />
        </AuthProvider>
      </ThemeProvider>
      {/* React Query DevTools (only in development) */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

### **useTrainees Hook**

```typescript
// src/hooks/useTrainees.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner@2.0.3';
import {
  getAllTrainees,
  getTraineeById,
  createTrainee,
  updateTrainee,
  deleteTrainee,
  searchTrainees,
  filterTrainees,
  uploadTraineePhoto,
  getTraineeStats,
} from '../api/trainees';
import type { Trainee, Training } from '../types';

/**
 * Hook to fetch all trainees
 */
export function useTrainees() {
  return useQuery({
    queryKey: ['trainees'],
    queryFn: getAllTrainees,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to fetch single trainee
 */
export function useTrainee(id: string | undefined) {
  return useQuery({
    queryKey: ['trainees', id],
    queryFn: () => getTraineeById(id!),
    enabled: !!id,
  });
}

/**
 * Hook to search trainees
 */
export function useSearchTrainees(query: string) {
  return useQuery({
    queryKey: ['trainees', 'search', query],
    queryFn: () => searchTrainees(query),
    enabled: query.length > 0,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook to filter trainees
 */
export function useFilterTrainees(filters: {
  municipality?: string;
  classification?: string;
  status?: 'active' | 'completed' | 'inactive';
}) {
  return useQuery({
    queryKey: ['trainees', 'filter', filters],
    queryFn: () => filterTrainees(filters),
    enabled: Object.values(filters).some(v => v !== undefined),
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Hook to get trainee statistics
 */
export function useTraineeStats() {
  return useQuery({
    queryKey: ['trainees', 'stats'],
    queryFn: getTraineeStats,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Hook to create trainee
 */
export function useCreateTrainee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      traineeData,
      trainings,
    }: {
      traineeData: Omit<Trainee, 'id' | 'createdAt' | 'updatedAt' | 'age' | 'fullAddress' | 'trainings'>;
      trainings: Omit<Training, 'id' | 'traineeId' | 'createdAt' | 'updatedAt'>[];
    }) => createTrainee(traineeData, trainings),
    onSuccess: (newTrainee) => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['trainees'] });
      toast.success(`Trainee ${newTrainee.firstName} ${newTrainee.lastName} created successfully!`);
    },
    onError: (error: Error) => {
      toast.error(`Failed to create trainee: ${error.message}`);
    },
  });
}

/**
 * Hook to update trainee
 */
export function useUpdateTrainee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      traineeData,
      trainings,
    }: {
      id: string;
      traineeData: Partial<Omit<Trainee, 'id' | 'createdAt' | 'updatedAt' | 'age' | 'fullAddress' | 'trainings'>>;
      trainings?: Omit<Training, 'id' | 'traineeId' | 'createdAt' | 'updatedAt'>[];
    }) => updateTrainee(id, traineeData, trainings),
    onMutate: async ({ id, traineeData }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['trainees', id] });

      // Snapshot previous value
      const previousTrainee = queryClient.getQueryData(['trainees', id]);

      // Optimistically update
      queryClient.setQueryData(['trainees', id], (old: any) => ({
        ...old,
        ...traineeData,
      }));

      return { previousTrainee };
    },
    onSuccess: (updatedTrainee) => {
      queryClient.invalidateQueries({ queryKey: ['trainees'] });
      queryClient.setQueryData(['trainees', updatedTrainee.id], updatedTrainee);
      toast.success(`Trainee ${updatedTrainee.firstName} ${updatedTrainee.lastName} updated successfully!`);
    },
    onError: (error: Error, variables, context) => {
      // Rollback on error
      if (context?.previousTrainee) {
        queryClient.setQueryData(['trainees', variables.id], context.previousTrainee);
      }
      toast.error(`Failed to update trainee: ${error.message}`);
    },
  });
}

/**
 * Hook to delete trainee
 */
export function useDeleteTrainee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTrainee,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['trainees'] });
      
      const previousTrainees = queryClient.getQueryData(['trainees']);

      // Optimistically remove from list
      queryClient.setQueryData(['trainees'], (old: Trainee[] | undefined) =>
        old?.filter(trainee => trainee.id !== id) || []
      );

      return { previousTrainees };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainees'] });
      toast.success('Trainee deleted successfully!');
    },
    onError: (error: Error, variables, context) => {
      if (context?.previousTrainees) {
        queryClient.setQueryData(['trainees'], context.previousTrainees);
      }
      toast.error(`Failed to delete trainee: ${error.message}`);
    },
  });
}

/**
 * Hook to upload trainee photo
 */
export function useUploadTraineePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ traineeId, file }: { traineeId: string; file: File }) =>
      uploadTraineePhoto(traineeId, file),
    onSuccess: (photoUrl, variables) => {
      queryClient.invalidateQueries({ queryKey: ['trainees', variables.traineeId] });
      toast.success('Photo uploaded successfully!');
    },
    onError: (error: Error) => {
      toast.error(`Failed to upload photo: ${error.message}`);
    },
  });
}
```

### **usePrograms Hook**

```typescript
// src/hooks/usePrograms.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner@2.0.3';
import {
  getAllPrograms,
  getProgramById,
  createProgram,
  updateProgram,
  deleteProgram,
} from '../api/programs';
import type { Program } from '../types';

export function usePrograms() {
  return useQuery({
    queryKey: ['programs'],
    queryFn: getAllPrograms,
  });
}

export function useProgram(id: string | undefined) {
  return useQuery({
    queryKey: ['programs', id],
    queryFn: () => getProgramById(id!),
    enabled: !!id,
  });
}

export function useCreateProgram() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProgram,
    onSuccess: (newProgram) => {
      queryClient.invalidateQueries({ queryKey: ['programs'] });
      toast.success(`Program "${newProgram.name}" created successfully!`);
    },
    onError: (error: Error) => {
      toast.error(`Failed to create program: ${error.message}`);
    },
  });
}

export function useUpdateProgram() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Program> }) =>
      updateProgram(id, data),
    onSuccess: (updatedProgram) => {
      queryClient.invalidateQueries({ queryKey: ['programs'] });
      queryClient.setQueryData(['programs', updatedProgram.id], updatedProgram);
      toast.success(`Program "${updatedProgram.name}" updated successfully!`);
    },
    onError: (error: Error) => {
      toast.error(`Failed to update program: ${error.message}`);
    },
  });
}

export function useDeleteProgram() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProgram,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programs'] });
      toast.success('Program deleted successfully!');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete program: ${error.message}`);
    },
  });
}
```

### **useItems Hook**

```typescript
// src/hooks/useItems.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner@2.0.3';
import {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  getInventoryStats,
} from '../api/items';
import type { Item } from '../types';

export function useItems() {
  return useQuery({
    queryKey: ['items'],
    queryFn: getAllItems,
  });
}

export function useItem(id: number | undefined) {
  return useQuery({
    queryKey: ['items', id],
    queryFn: () => getItemById(id!),
    enabled: id !== undefined,
  });
}

export function useInventoryStats() {
  return useQuery({
    queryKey: ['items', 'stats'],
    queryFn: getInventoryStats,
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createItem,
    onSuccess: (newItem) => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      toast.success(`Item "${newItem.name}" created successfully!`);
    },
    onError: (error: Error) => {
      toast.error(`Failed to create item: ${error.message}`);
    },
  });
}

export function useUpdateItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Item> }) =>
      updateItem(id, data),
    onSuccess: (updatedItem) => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.setQueryData(['items', updatedItem.id], updatedItem);
      toast.success(`Item "${updatedItem.name}" updated successfully!`);
    },
    onError: (error: Error) => {
      toast.error(`Failed to update item: ${error.message}`);
    },
  });
}

export function useDeleteItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      toast.success('Item deleted successfully!');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete item: ${error.message}`);
    },
  });
}
```

### **useLendings Hook**

```typescript
// src/hooks/useLendings.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner@2.0.3';
import {
  getAllLendings,
  getLendingById,
  createLending,
  returnLending,
  deleteLending,
  getActiveLendings,
  getOverdueLendings,
} from '../api/lendings';
import type { Lending } from '../types';

export function useLendings() {
  return useQuery({
    queryKey: ['lendings'],
    queryFn: getAllLendings,
  });
}

export function useActiveLendings() {
  return useQuery({
    queryKey: ['lendings', 'active'],
    queryFn: getActiveLendings,
  });
}

export function useOverdueLendings() {
  return useQuery({
    queryKey: ['lendings', 'overdue'],
    queryFn: getOverdueLendings,
  });
}

export function useLending(id: string | undefined) {
  return useQuery({
    queryKey: ['lendings', id],
    queryFn: () => getLendingById(id!),
    enabled: !!id,
  });
}

export function useCreateLending() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createLending,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lendings'] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
      toast.success('Item lent successfully!');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create lending: ${error.message}`);
    },
  });
}

export function useReturnLending() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: returnLending,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lendings'] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
      toast.success('Item returned successfully!');
    },
    onError: (error: Error) => {
      toast.error(`Failed to return item: ${error.message}`);
    },
  });
}

export function useDeleteLending() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteLending,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lendings'] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
      toast.success('Lending deleted successfully!');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete lending: ${error.message}`);
    },
  });
}
```

---

## 🔄 Real-time Updates

### **Real-time Hook**

```typescript
// src/hooks/useRealtime.ts

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { RealtimeChannel } from '@supabase/supabase-js';

/**
 * Subscribe to real-time updates for a table
 */
export function useRealtimeSubscription(
  table: 'trainees' | 'programs' | 'items' | 'lendings',
  queryKey: string[]
) {
  const queryClient = useQueryClient();

  useEffect(() => {
    let channel: RealtimeChannel;

    const setupSubscription = async () => {
      channel = supabase
        .channel(`${table}-changes`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: table,
          },
          (payload) => {
            console.log(`Real-time update for ${table}:`, payload);

            // Invalidate queries to refetch fresh data
            queryClient.invalidateQueries({ queryKey });

            // You can also do optimistic updates here
            if (payload.eventType === 'INSERT') {
              // Handle insert
            } else if (payload.eventType === 'UPDATE') {
              // Handle update
            } else if (payload.eventType === 'DELETE') {
              // Handle delete
            }
          }
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            console.log(`✅ Subscribed to ${table} real-time updates`);
          }
        });
    };

    setupSubscription();

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
        console.log(`🔴 Unsubscribed from ${table} real-time updates`);
      }
    };
  }, [table, queryKey, queryClient]);
}

/**
 * Hook to enable real-time for trainees
 */
export function useRealtimeTrainees() {
  useRealtimeSubscription('trainees', ['trainees']);
}

/**
 * Hook to enable real-time for programs
 */
export function useRealtimePrograms() {
  useRealtimeSubscription('programs', ['programs']);
}

/**
 * Hook to enable real-time for items
 */
export function useRealtimeItems() {
  useRealtimeSubscription('items', ['items']);
}

/**
 * Hook to enable real-time for lendings
 */
export function useRealtimeLendings() {
  useRealtimeSubscription('lendings', ['lendings']);
}
```

---

## 🔐 Authentication with Supabase

### **Update AuthContext**

```typescript
// src/contexts/AuthContext.tsx

import { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { User, Session } from '@supabase/supabase-js';
import { UserRole, getRolePermissions, Permission } from '../utils/roles';
import { authLogger } from '../utils/activityLogger';

interface UserProfile {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  email?: string;
  avatarUrl?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  session: Session | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
  permissions: Permission;
  hasPermission: (permission: keyof Permission) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        loadUserProfile(session.user.id);
      } else {
        setIsLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        loadUserProfile(session.user.id);
      } else {
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;

      setUser({
        id: data.id,
        username: data.username,
        fullName: data.full_name,
        role: data.role,
        email: data.email,
        avatarUrl: data.avatar_url,
      });
    } catch (error) {
      console.error('Error loading user profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const permissions = useMemo(() => {
    if (!user || !user.role) {
      return {
        canManageTrainees: false,
        canManageItems: false,
        canManageLendings: false,
        canViewReports: false,
        canManageSettings: false,
        canDeleteRecords: false,
        canScanQR: false,
        canManagePrograms: false,
        canManageCMS: false,
        canManageAccounts: false,
      };
    }
    return getRolePermissions(user.role);
  }, [user]);

  const hasPermission = (permission: keyof Permission): boolean => {
    if (!user || !user.role) {
      return false;
    }
    const userPermissions = getRolePermissions(user.role);
    return userPermissions?.[permission] ?? false;
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Update last login
      await supabase
        .from('user_profiles')
        .update({ last_login_at: new Date().toISOString() })
        .eq('id', data.user.id);

      // Load user profile
      await loadUserProfile(data.user.id);

      // Log successful login
      if (user) {
        authLogger.login(user.fullName, user.id, user.role);
      }

      return true;
    } catch (error: any) {
      console.error('Login error:', error);
      authLogger.loginFailed(email, error.message);
      return false;
    }
  };

  const logout = async () => {
    try {
      if (user) {
        authLogger.logout(user.fullName, user.id);
      }

      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        login,
        logout,
        isAuthenticated: !!user,
        isLoading,
        permissions,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
```

---

## 📄 Frontend Integration Examples

### **Example: TraineesPage with Supabase**

```typescript
// src/pages/TraineesPage.tsx

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { useTrainees, useDeleteTrainee } from '../hooks/useTrainees';
import { useRealtimeTrainees } from '../hooks/useRealtime';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Search, UserPlus, Loader2 } from 'lucide-react';

export default function TraineesPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch trainees with React Query
  const { data: trainees, isLoading, error } = useTrainees();

  // Enable real-time updates
  useRealtimeTrainees();

  // Delete mutation
  const { mutate: deleteTrainee, isPending: isDeleting } = useDeleteTrainee();

  // Filter trainees by search query
  const filteredTrainees = trainees?.filter(trainee =>
    `${trainee.firstName} ${trainee.lastName}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  ) || [];

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this trainee?')) {
      deleteTrainee(id);
    }
  };

  if (error) {
    return (
      <DashboardLayout title="Trainees">
        <Card>
          <CardContent className="p-6 text-center text-red-500">
            Error loading trainees: {error.message}
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Trainees">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2>Trainees</h2>
            <p className="text-muted-foreground">
              Manage trainee profiles and registrations
            </p>
          </div>
          <Button onClick={() => navigate('/trainees/new')}>
            <UserPlus className="mr-2 size-4" />
            Add Trainee
          </Button>
        </div>

        {/* Search */}
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search trainees..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardContent>
        </Card>

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-16 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Trainee List */}
        {!isLoading && (
          <div className="space-y-3">
            {filteredTrainees.map(trainee => (
              <Card key={trainee.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3>{trainee.firstName} {trainee.lastName}</h3>
                      <p className="text-sm text-muted-foreground">
                        {trainee.email || trainee.contactNumber}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Badge>{trainee.classification}</Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/trainees/${trainee.id}/edit`)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(trainee.id)}
                        disabled={isDeleting}
                      >
                        {isDeleting && <Loader2 className="mr-2 size-4 animate-spin" />}
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredTrainees.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-muted-foreground">No trainees found</p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
```

### **Example: TraineeFormPage with Supabase**

```typescript
// src/pages/TraineeFormPage.tsx

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { useTrainee, useCreateTrainee, useUpdateTrainee } from '../hooks/useTrainees';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Loader2 } from 'lucide-react';

export default function TraineeFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  // Fetch existing trainee if editing
  const { data: existingTrainee, isLoading: isLoadingTrainee } = useTrainee(id);

  // Mutations
  const { mutate: createTrainee, isPending: isCreating } = useCreateTrainee();
  const { mutate: updateTrainee, isPending: isUpdating } = useUpdateTrainee();

  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    contactNumber: '',
    // ... other fields
  });

  // Populate form when editing
  useEffect(() => {
    if (existingTrainee) {
      setFormData({
        firstName: existingTrainee.firstName,
        lastName: existingTrainee.lastName,
        email: existingTrainee.email || '',
        contactNumber: existingTrainee.contactNumber,
        // ... other fields
      });
    }
  }, [existingTrainee]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isEditing) {
      updateTrainee(
        {
          id: id!,
          traineeData: formData,
        },
        {
          onSuccess: () => {
            navigate('/trainees');
          },
        }
      );
    } else {
      createTrainee(
        {
          traineeData: formData as any,
          trainings: [],
        },
        {
          onSuccess: () => {
            navigate('/trainees');
          },
        }
      );
    }
  };

  const isSubmitting = isCreating || isUpdating;

  if (isLoadingTrainee) {
    return (
      <DashboardLayout title={isEditing ? 'Edit Trainee' : 'Add Trainee'}>
        <div className="flex justify-center p-12">
          <Loader2 className="size-8 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={isEditing ? 'Edit Trainee' : 'Add Trainee'}>
      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="firstName">First Name *</Label>
            <Input
              id="firstName"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lastName">Last Name *</Label>
            <Input
              id="lastName"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              required
            />
          </div>

          {/* ... other fields ... */}
        </div>

        <div className="flex gap-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
            {isEditing ? 'Update' : 'Create'} Trainee
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/trainees')}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        </div>
      </form>
    </DashboardLayout>
  );
}
```

---

## ✅ Testing Strategy

### **1. Unit Tests for API Functions**

```typescript
// src/api/__tests__/trainees.test.ts

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createTrainee, getTraineeById, updateTrainee, deleteTrainee } from '../trainees';

describe('Trainee API', () => {
  let createdTraineeId: string;

  it('should create a trainee', async () => {
    const trainee = await createTrainee(
      {
        firstName: 'Test',
        lastName: 'User',
        sex: 'male',
        birthdate: '2000-01-01',
        birthplace: 'Manila',
        contactNumber: '09123456789',
        province: 'Oriental Mindoro',
        municipality: 'Bongabong',
        barangay: 'Poblacion',
        educationalAttainment: 'College',
        classification: 'Student',
      },
      []
    );

    expect(trainee.id).toBeDefined();
    expect(trainee.firstName).toBe('Test');
    createdTraineeId = trainee.id;
  });

  it('should get trainee by ID', async () => {
    const trainee = await getTraineeById(createdTraineeId);
    expect(trainee.id).toBe(createdTraineeId);
  });

  it('should update trainee', async () => {
    const updated = await updateTrainee(createdTraineeId, {
      firstName: 'Updated',
    });
    expect(updated.firstName).toBe('Updated');
  });

  it('should delete trainee', async () => {
    await deleteTrainee(createdTraineeId);
    await expect(getTraineeById(createdTraineeId)).rejects.toThrow();
  });
});
```

### **2. Integration Tests**

```typescript
// src/__tests__/trainee-flow.test.tsx

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../lib/queryClient';
import TraineesPage from '../pages/TraineesPage';

test('complete trainee workflow', async () => {
  render(
    <QueryClientProvider client={queryClient}>
      <TraineesPage />
    </QueryClientProvider>
  );

  // Wait for data to load
  await waitFor(() => {
    expect(screen.getByText('Add Trainee')).toBeInTheDocument();
  });

  // Click add button
  const addButton = screen.getByText('Add Trainee');
  await userEvent.click(addButton);

  // ... rest of test
});
```

---

## 🚀 Deployment Guide

### **Step 1: Environment Variables**

```bash
# .env.production
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-production-anon-key
```

### **Step 2: Build for Production**

```bash
# Build the app
npm run build

# Test production build locally
npm run preview
```

### **Step 3: Deploy to Vercel/Netlify**

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod

# Or use Netlify
netlify deploy --prod
```

### **Step 4: Post-Deployment Checklist**

- ✅ Verify environment variables
- ✅ Test authentication
- ✅ Test CRUD operations
- ✅ Test real-time updates
- ✅ Test file uploads
- ✅ Monitor error logs
- ✅ Set up backups
- ✅ Configure custom domain

---

## 📚 Additional Resources

- **Supabase Documentation**: https://supabase.com/docs
- **React Query Documentation**: https://tanstack.com/query/latest
- **PostgreSQL Documentation**: https://www.postgresql.org/docs/

---

**Ready to implement!** 🎉

Follow this guide step-by-step to migrate your BMDC application from LocalStorage to a full Supabase backend with PostgreSQL database, authentication, real-time updates, and file storage.
