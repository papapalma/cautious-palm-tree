import { NextRequest } from 'next/server';
import { anomalyService } from '@/services/anomalyService';
import { requireAuth } from '@/middleware/auth';
import { successResponse } from '@/utils/responses';
import { withErrorHandler } from '@/middleware/errorHandler';
import { handleOptionsRequest } from '@/middleware/cors';

// OPTIONS /api/anomalies - Handle CORS preflight
export async function OPTIONS(request: NextRequest) {
  return handleOptionsRequest(request);
}

// GET /api/anomalies - Get all anomalies
export const GET = withErrorHandler(async (request: NextRequest) => {
  const authResult = requireAuth(request);
  if ('error' in authResult) return authResult.error;
  
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || undefined;

  // Accept comma-separated multi-value filters (e.g. severity=critical,warning)
  const severityParam = searchParams.get('severity') || undefined;
  const severity = severityParam ? severityParam.split(',') : undefined;

  const statusParam = searchParams.get('status') || undefined;
  const status = statusParam ? statusParam.split(',') : undefined;

  const categoryParam = searchParams.get('category') || undefined;
  const category = categoryParam ? categoryParam.split(',') : undefined;

  const dateFrom = searchParams.get('dateFrom') || undefined;
  const dateTo = searchParams.get('dateTo') || undefined;
  const search = searchParams.get('search') || undefined;
  
  const anomalies = await anomalyService.getAllAnomalies({
    type,
    category,
    severity,
    status,
    dateFrom,
    dateTo,
    search,
  });
  
  return successResponse(anomalies);
});
