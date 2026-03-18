import api from './api';

/**
 * Reports API Service
 * All reporting and analytics API calls
 */

export interface ReportFilters {
  startDate?: string;
  endDate?: string;
  module?: string;
  format?: 'json' | 'csv' | 'pdf';
}

export interface DashboardStats {
  trainees: {
    total: number;
    active: number;
    completed: number;
    inactive: number;
  };
  inventory: {
    total: number;
    available: number;
    borrowed: number;
    lowStock: number;
  };
  lending: {
    total: number;
    active: number;
    overdue: number;
    returned: number;
  };
  programs: {
    total: number;
    ongoing: number;
    upcoming: number;
    completed: number;
  };
}

export interface TraineeReport {
  totalTrainees: number;
  byProgram: Record<string, number>;
  byStatus: Record<string, number>;
  enrollmentTrend: Array<{ date: string; count: number }>;
  completionRate: number;
}

export interface InventoryReport {
  totalItems: number;
  totalValue: number;
  byCategory: Record<string, number>;
  utilizationRate: number;
  lowStockItems: Array<{ id: string; name: string; quantity: number }>;
}

export interface LendingReport {
  totalTransactions: number;
  activeLoans: number;
  overdueItems: number;
  returnRate: number;
  popularItems: Array<{ id: string; name: string; borrowCount: number }>;
  borrowingTrend: Array<{ date: string; count: number }>;
}

export interface ProgramReport {
  totalPrograms: number;
  enrollmentRate: number;
  completionRate: number;
  byCategory: Record<string, number>;
  popularPrograms: Array<{ id: string; name: string; enrolled: number }>;
}

class ReportService {
  /**
   * Get dashboard statistics
   */
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await api.get<DashboardStats>('/reports/dashboard');
    return response.data;
  }

  /**
   * Get trainee report
   * TODO: Backend endpoint not yet implemented
   */
  async getTraineeReport(filters?: ReportFilters): Promise<TraineeReport> {
    // const response = await api.get<TraineeReport>('/reports/trainees', filters);
    // return response.data;
    throw new Error('Trainee report endpoint not yet implemented in backend');
  }

  /**
   * Get inventory report
   * Backend endpoint: GET /api/reports/inventory
   */
  async getInventoryReport(filters?: ReportFilters): Promise<InventoryReport> {
    const response = await api.get<InventoryReport>('/reports/inventory', filters);
    return response.data;
  }

  /**
   * Get lending report
   * Backend endpoint: GET /api/reports/lendings
   */
  async getLendingReport(filters?: ReportFilters): Promise<LendingReport> {
    const response = await api.get<LendingReport>('/reports/lendings', filters);
    return response.data;
  }

  /**
   * Get program report
   * TODO: Backend endpoint not yet implemented
   */
  async getProgramReport(filters?: ReportFilters): Promise<ProgramReport> {
    // const response = await api.get<ProgramReport>('/reports/programs', filters);
    // return response.data;
    throw new Error('Program report endpoint not yet implemented in backend');
  }

  /**
   * Get anomalies report
   * Backend endpoint: GET /api/reports/anomalies
   */
  async getAnomaliesReport(filters?: ReportFilters) {
    const response = await api.get('/reports/anomalies', filters);
    return response.data;
  }

  /**
   * Generate comprehensive report
   * TODO: Backend endpoint not yet implemented
   */
  async generateComprehensiveReport(filters?: ReportFilters) {
    // const response = await api.post('/reports/comprehensive', filters);
    // return response.data;
    throw new Error('Comprehensive report endpoint not yet implemented in backend');
  }

  /**
   * Export report to PDF
   * TODO: Backend endpoint not yet implemented
   */
  async exportReportToPDF(reportType: string, filters?: ReportFilters): Promise<void> {
    // await api.downloadFile(
    //   `/reports/${reportType}/pdf`,
    //   `${reportType}-report.pdf`,
    //   filters
    // );
    throw new Error('Export to PDF endpoint not yet implemented in backend');
  }

  /**
   * Export report to CSV
   * TODO: Backend endpoint not yet implemented
   */
  async exportReportToCSV(reportType: string, filters?: ReportFilters): Promise<void> {
    // await api.downloadFile(
    //   `/reports/${reportType}/csv`,
    //   `${reportType}-report.csv`,
    //   filters
    // );
    throw new Error('Export to CSV endpoint not yet implemented in backend');
  }

  /**
   * Get activity analytics
   * TODO: Backend endpoint not yet implemented
   */
  async getActivityAnalytics(filters?: ReportFilters) {
    // const response = await api.get('/reports/activity', filters);
    // return response.data;
    throw new Error('Activity analytics endpoint not yet implemented in backend');
  }

  /**
   * Get user analytics
   * TODO: Backend endpoint not yet implemented
   */
  async getUserAnalytics(filters?: ReportFilters) {
    // const response = await api.get('/reports/users', filters);
    // return response.data;
    throw new Error('User analytics endpoint not yet implemented in backend');
  }

  /**
   * Schedule automated report
   * TODO: Backend endpoint not yet implemented
   */
  async scheduleReport(config: {
    reportType: string;
    frequency: 'daily' | 'weekly' | 'monthly';
    recipients: string[];
    format: 'pdf' | 'csv';
  }) {
    // const response = await api.post('/reports/schedule', config);
    // return response.data;
    throw new Error('Schedule report endpoint not yet implemented in backend');
  }
}

export const reportService = new ReportService();
export default reportService;
