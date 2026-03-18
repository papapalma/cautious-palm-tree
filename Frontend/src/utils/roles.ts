export type UserRole = 'admin' | 'staff-trainees' | 'staff-inventory' | 'trainee';

export interface Permission {
  canManageTrainees: boolean;
  canManageItems: boolean;
  canManageLendings: boolean;
  canViewReports: boolean;
  canManageSettings: boolean;
  canDeleteRecords: boolean;
  canScanQR: boolean;
  canManagePrograms: boolean;
  canManageCMS: boolean;
  canManageAccounts: boolean;
  canViewAnomalies: boolean;
  canResolveAnomalies: boolean;
  canConfigureDetection: boolean;
  canExportAnomalies: boolean;
  canTriggerDetection: boolean;
  canViewActivityLogs: boolean; // Activity Logs - Administrator only
  canExportActivityLogs: boolean; // Export Activity Logs - Administrator only
}

export const ROLE_PERMISSIONS: Record<UserRole, Permission> = {
  admin: {
    canManageTrainees: true,
    canManageItems: true,
    canManageLendings: true,
    canViewReports: true,
    canManageSettings: true,
    canDeleteRecords: true,
    canScanQR: true,
    canManagePrograms: true,
    canManageCMS: true,
    canManageAccounts: true,
    canViewAnomalies: true,
    canResolveAnomalies: true,
    canConfigureDetection: true,
    canExportAnomalies: true,
    canTriggerDetection: true,
    canViewActivityLogs: true, // Activity Logs - Administrator only
    canExportActivityLogs: true, // Export Activity Logs - Administrator only
  },
  'staff-trainees': {
    canManageTrainees: true,
    canManageItems: false,
    canManageLendings: false,
    canViewReports: true,
    canManageSettings: true,
    canDeleteRecords: false,
    canScanQR: false,
    canManagePrograms: true,
    canManageCMS: false,
    canManageAccounts: false,
    canViewAnomalies: false,
    canResolveAnomalies: false,
    canConfigureDetection: false,
    canExportAnomalies: false,
    canTriggerDetection: false,
    canViewActivityLogs: false, // Activity Logs - Administrator only
    canExportActivityLogs: false, // Export Activity Logs - Administrator only
  },
  'staff-inventory': {
    canManageTrainees: false,
    canManageItems: true,
    canManageLendings: true,
    canViewReports: true,
    canManageSettings: true,
    canDeleteRecords: false,
    canScanQR: true,
    canManagePrograms: false,
    canManageCMS: false,
    canManageAccounts: false,
    canViewAnomalies: false,
    canResolveAnomalies: false,
    canConfigureDetection: false,
    canExportAnomalies: false,
    canTriggerDetection: false,
    canViewActivityLogs: false, // Activity Logs - Administrator only
    canExportActivityLogs: false, // Export Activity Logs - Administrator only
  },
  'trainee': {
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
  },
};

export function getRolePermissions(role: UserRole): Permission {
  return ROLE_PERMISSIONS[role];
}

export function getRoleBadgeColor(role: UserRole): string {
  switch (role) {
    case 'admin':
      return 'bg-primary text-primary-foreground';
    case 'staff-trainees':
      return 'bg-secondary text-secondary-foreground';
    case 'staff-inventory':
      return 'bg-accent text-accent-foreground';
    case 'trainee':
      return 'bg-blue-600 text-white border-blue-700';
  }
}

export function getRoleDisplayName(role: UserRole): string {
  switch (role) {
    case 'admin':
      return 'Administrator';
    case 'staff-trainees':
      return 'Staff (Trainees)';
    case 'staff-inventory':
      return 'Staff (Inventory)';
    case 'trainee':
      return 'Trainee';
  }
}