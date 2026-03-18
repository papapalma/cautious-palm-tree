import { createContext, useContext, useState, useMemo, ReactNode } from 'react';
import { UserRole, getRolePermissions, Permission } from '../utils/roles';
import { authLogger } from '../utils/activityLogger';
import authService from '../services/authService';

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  permissions: Permission;
  hasPermission: (permission: keyof Permission) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEFAULT_PERMISSIONS: Permission = {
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
  canViewAnomalies: false,
  canResolveAnomalies: false,
  canConfigureDetection: false,
  canExportAnomalies: false,
  canTriggerDetection: false,
  canViewActivityLogs: false,
  canExportActivityLogs: false,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('bmdc-user');
    return saved ? JSON.parse(saved) : null;
  });

  const permissions = useMemo(() => {
    if (!user || !user.role) {
      return DEFAULT_PERMISSIONS;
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
      const response = await authService.login({ email, password });
      
      const userData = {
        id: response.user.id,
        name: response.user.username,
        email: response.user.email,
        role: response.user.role as UserRole,
      };
      
      setUser(userData);
      localStorage.setItem('bmdc-user', JSON.stringify(userData));
      
      // Log successful login
      authLogger.login(userData.name, userData.id, userData.role);
      
      return true;
    } catch (error) {
      console.error('Login error:', error);
      // Log failed login attempt
      authLogger.loginFailed(email, 'Invalid credentials');
      return false;
    }
  };

  const logout = async () => {
    // Log logout before clearing user
    if (user) {
      authLogger.logout(user.name, user.id);
    }

    await authService.logout();
    setUser(null);
    localStorage.removeItem('bmdc-user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, permissions, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}