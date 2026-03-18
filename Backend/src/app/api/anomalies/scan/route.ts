import { NextRequest } from 'next/server';
import { anomalyService } from '@/services/anomalyService';
import { requireRole } from '@/middleware/auth';
import { successResponse } from '@/utils/responses';
import { withErrorHandler } from '@/middleware/errorHandler';
import { handleOptionsRequest } from '@/middleware/cors';
import { activityLogService } from '@/services/activityLogService';

// OPTIONS /api/anomalies/scan - Handle CORS preflight
export async function OPTIONS(request: NextRequest) {
  return handleOptionsRequest(request);
}

/**
 * POST /api/anomalies/scan
 * Trigger manual anomaly detection scan
 * Runs all detection checks:
 * - Quantity discrepancies
 * - Overdue lendings
 * - Trainee name-email mismatches
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const authResult = requireRole(request, ['admin', 'staff-inventory', 'staff-trainees']);
  if ('error' in authResult) return authResult.error;

  const userId = authResult.user.userId;
  const userEmail = authResult.user.email;

  // Run all detection checks
  const result = await anomalyService.runAllDetections();

  // Calculate counts by severity
  const criticalCount = result.anomalies.filter(a => a.severity === 'critical').length;
  const warningCount = result.anomalies.filter(a => a.severity === 'warning').length;
  const infoCount = result.anomalies.filter(a => a.severity === 'info').length;

  // Log the scan activity
  await activityLogService.logAction(
    userId,
    'trigger_anomaly_scan',
    'anomaly',
    'scan',
    {
      email: userEmail,
      total_found: result.total_found,
      by_type: result.by_type,
      critical_count: criticalCount,
      warning_count: warningCount,
      info_count: infoCount,
    }
  );

  return successResponse({
    id: `scan-${Date.now()}`,
    started_at: new Date().toISOString(),
    completed_at: new Date().toISOString(),
    duration_seconds: 0,
    total_anomalies_found: result.total_found,
    critical_count: criticalCount,
    warning_count: warningCount,
    info_count: infoCount,
    trigger_type: 'manual',
    triggered_by: userEmail,
    status: 'completed',
    error_message: null,
    config_snapshot: result.by_type,
  });
});
