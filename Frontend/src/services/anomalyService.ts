import api from './api';
import { Anomaly, AnomalyFilters, ResolutionRequest, DetectionRun, DetectionConfig, AnomalySummary } from '../types/anomaly';

/**
 * Anomaly Detection API Service
 * All data quality anomaly detection API calls
 */

class AnomalyService {
  /**
   * Get all anomalies with filters
   */
  async getAnomalies(filters?: AnomalyFilters): Promise<Anomaly[]> {
    const params: Record<string, string> = {};
    if (filters?.category?.length) params.category = filters.category.join(',');
    if (filters?.severity?.length) params.severity = filters.severity.join(',');
    if (filters?.status?.length) params.status = filters.status.join(',');
    if (filters?.dateFrom) params.dateFrom = filters.dateFrom;
    if (filters?.dateTo) params.dateTo = filters.dateTo;
    if (filters?.searchQuery) params.search = filters.searchQuery;
    const response = await api.get<Anomaly[]>('/anomalies', Object.keys(params).length ? params : undefined);
    return response.data;
  }

  /**
   * Get anomaly by ID
   */
  async getAnomalyById(id: string): Promise<Anomaly> {
    const response = await api.get<Anomaly>(`/anomalies/${id}`);
    return response.data;
  }

  /**
   * Get anomaly summary statistics
   */
  async getAnomalySummary(): Promise<AnomalySummary> {
    const response = await api.get<AnomalySummary>('/anomalies/summary');
    return response.data;
  }

  /**
   * Resolve an anomaly
   */
  async resolveAnomaly(id: string, resolution: ResolutionRequest): Promise<Anomaly> {
    const response = await api.post<Anomaly>(`/anomalies/${id}/resolve`, resolution);
    return response.data;
  }

  /**
   * Reopen a resolved or dismissed anomaly
   */
  async reopenAnomaly(id: string): Promise<Anomaly> {
    const response = await api.post<Anomaly>(`/anomalies/${id}/reopen`);
    return response.data;
  }

  /**
   * Trigger manual detection scan
   * Runs all anomaly detection checks
   */
  async triggerManualScan(): Promise<DetectionRun> {
    const response = await api.post<DetectionRun>('/anomalies/scan');
    return response.data;
  }

  /**
   * Get detection configuration
   * TODO: Backend endpoint not yet implemented
   */
  async getDetectionConfig(): Promise<DetectionConfig> {
    // const response = await api.get<DetectionConfig>('/anomalies/config');
    // return response.data;
    throw new Error('Detection config endpoint not yet implemented in backend');
  }

  /**
   * Update detection configuration
   * TODO: Backend endpoint not yet implemented
   */
  async updateDetectionConfig(config: Partial<DetectionConfig>): Promise<DetectionConfig> {
    // const response = await api.put<DetectionConfig>('/anomalies/config', config);
    // return response.data;
    throw new Error('Update detection config endpoint not yet implemented in backend');
  }

  /**
   * Get detection run history
   * TODO: Backend endpoint not yet implemented
   */
  async getDetectionRuns(limit?: number): Promise<DetectionRun[]> {
    // const response = await api.get<DetectionRun[]>('/anomalies/runs', { limit });
    // return response.data;
    throw new Error('Detection runs endpoint not yet implemented in backend');
  }

  /**
   * Get detection run by ID
   * TODO: Backend endpoint not yet implemented
   */
  async getDetectionRunById(id: string): Promise<DetectionRun> {
    // const response = await api.get<DetectionRun>(`/anomalies/runs/${id}`);
    // return response.data;
    throw new Error('Detection run by ID endpoint not yet implemented in backend');
  }

  /**
   * Export anomalies to CSV
   * TODO: Backend endpoint not yet implemented
   */
  async exportAnomaliesToCSV(anomalies: Anomaly[]): Promise<string> {
    // const response = await api.post<{ csv: string }>('/anomalies/export', { anomalies });
    // return response.data.csv;
    throw new Error('Export anomalies endpoint not yet implemented in backend');
  }

  /**
   * Get anomalies by category
   * TODO: Backend endpoint not yet implemented
   */
  async getAnomaliesByCategory(category: string): Promise<Anomaly[]> {
    // const response = await api.get<Anomaly[]>(`/anomalies/category/${category}`);
    // return response.data;
    throw new Error('Get anomalies by category endpoint not yet implemented in backend');
  }

  /**
   * Get anomalies by severity
   * TODO: Backend endpoint not yet implemented
   */
  async getAnomaliesBySeverity(severity: string): Promise<Anomaly[]> {
    // const response = await api.get<Anomaly[]>(`/anomalies/severity/${severity}`);
    // return response.data;
    throw new Error('Get anomalies by severity endpoint not yet implemented in backend');
  }

  /**
   * Get anomalies by entity
   * TODO: Backend endpoint not yet implemented
   */
  async getAnomaliesByEntity(entityType: string, entityId: string): Promise<Anomaly[]> {
    // const response = await api.get<Anomaly[]>(`/anomalies/entity/${entityType}/${entityId}`);
    // return response.data;
    throw new Error('Get anomalies by entity endpoint not yet implemented in backend');
  }

  /**
   * Dismiss multiple anomalies
   * TODO: Backend endpoint not yet implemented
   */
  async dismissAnomalies(ids: string[], reason: string): Promise<void> {
    // await api.post('/anomalies/dismiss-bulk', { ids, reason });
    throw new Error('Dismiss anomalies endpoint not yet implemented in backend');
  }

  /**
   * Auto-resolve anomalies
   * TODO: Backend endpoint not yet implemented
   */
  async autoResolveAnomalies(category?: string): Promise<{ resolved: number }> {
    // const response = await api.post<{ resolved: number }>('/anomalies/auto-resolve', { category });
    // return response.data;
    throw new Error('Auto-resolve anomalies endpoint not yet implemented in backend');
  }
}

export const anomalyService = new AnomalyService();
export default anomalyService;
