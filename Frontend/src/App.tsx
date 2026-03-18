import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { Toaster } from './components/ui/sonner';
import ProtectedRoute from './components/ProtectedRoute';
import { useEffect } from 'react';
import { initializePWA } from './utils/pwa';
import { initializeDatabase } from './utils/offlineDB';
import { offlineManager } from './utils/offlineManager';
import { toast } from 'sonner@2.0.3';
import PWAInstallPrompt from './components/PWAInstallPrompt';
import OfflineIndicator from './components/OfflineIndicator';

// Pages
import LandingPage from './pages/NewLandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import TraineesPage from './pages/TraineesPage';
import TraineeFormPage from './pages/TraineeFormPage';
import ItemsPage from './pages/ItemsPage';
import ItemFormPage from './pages/ItemFormPage';
import LendingsPage from './pages/LendingsPage';
import ScanPage from './pages/ScanPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import ProgramsPage from './pages/ProgramsPage';
import ProgramFormPage from './pages/ProgramFormPage';
import CMSSettingsPage from './pages/CMSSettingsPage';
import AccountManagementPage from './pages/AccountManagementPage';
import ActivityLogsPage from './pages/ActivityLogsPage';
import AnomalyDashboardPage from './pages/AnomalyDashboardPage';
import OfflinePage from './pages/OfflinePage';
import NotFoundPage from './pages/NotFoundPage';
import TraineeDashboardPage from './pages/TraineeDashboardPage';
import TraineeProfilePage from './pages/TraineeProfilePage';
import NonAttendanceDatesPage from './pages/NonAttendanceDatesPage';
import TraineeRegistrationPage from './pages/TraineeRegistrationPage';
import AttendancePage from './pages/AttendancePage';

export default function App() {
  useEffect(() => {
    // Initialize PWA features with callbacks
    initializePWA({
      onOnline: () => {
        toast.success('Connection restored', {
          description: 'You are back online',
        });
        // Trigger sync when back online
        offlineManager.syncPendingOperations();
      },
      onOffline: () => {
        toast.warning('Connection lost', {
          description: 'You are now offline. Changes will sync when reconnected.',
        });
      },
    });

    // Initialize offline database
    initializeDatabase().then(() => {
      console.log('✅ Offline database initialized');
    }).catch((error) => {
      console.error('❌ Failed to initialize offline database:', error);
    });
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <OfflineIndicator />
          <PWAInstallPrompt />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<TraineeRegistrationPage />} />
            <Route path="/offline" element={<OfflinePage />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/trainees" element={<ProtectedRoute><TraineesPage /></ProtectedRoute>} />
            <Route path="/trainees/new" element={<ProtectedRoute><TraineeFormPage /></ProtectedRoute>} />
            <Route path="/trainees/:id/edit" element={<ProtectedRoute><TraineeFormPage /></ProtectedRoute>} />
            <Route path="/items" element={<ProtectedRoute><ItemsPage /></ProtectedRoute>} />
            <Route path="/items/new" element={<ProtectedRoute><ItemFormPage /></ProtectedRoute>} />
            <Route path="/items/:id/edit" element={<ProtectedRoute><ItemFormPage /></ProtectedRoute>} />
            <Route path="/lendings" element={<ProtectedRoute><LendingsPage /></ProtectedRoute>} />
            <Route path="/scan" element={<ProtectedRoute><ScanPage /></ProtectedRoute>} />
            <Route path="/programs" element={<ProtectedRoute><ProgramsPage /></ProtectedRoute>} />
            <Route path="/programs/new" element={<ProtectedRoute><ProgramFormPage /></ProtectedRoute>} />
            <Route path="/programs/:id/edit" element={<ProtectedRoute><ProgramFormPage /></ProtectedRoute>} />
            <Route path="/programs/:id/attendance" element={<ProtectedRoute><AttendancePage /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
            <Route path="/activity-logs" element={<ProtectedRoute><ActivityLogsPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
            <Route path="/cms-settings" element={<ProtectedRoute><CMSSettingsPage /></ProtectedRoute>} />
            <Route path="/account-management" element={<ProtectedRoute><AccountManagementPage /></ProtectedRoute>} />
            <Route path="/anomalies" element={<ProtectedRoute><AnomalyDashboardPage /></ProtectedRoute>} />
            <Route path="/non-attendance-dates" element={<ProtectedRoute><NonAttendanceDatesPage /></ProtectedRoute>} />
            
            {/* Trainee-specific Routes */}
            <Route path="/trainee/dashboard" element={<ProtectedRoute><TraineeDashboardPage /></ProtectedRoute>} />
            <Route path="/trainee/profile" element={<ProtectedRoute><TraineeProfilePage /></ProtectedRoute>} />

            {/* 404 */}
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
          <Toaster />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}