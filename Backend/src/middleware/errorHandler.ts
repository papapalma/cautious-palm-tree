import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { DatabaseError } from '@/lib/db';
import { logger } from '@/utils/logger';
import { errorResponse, serverErrorResponse, validationErrorResponse } from '@/utils/responses';
import { addCorsHeaders } from './cors';

export const handleError = (error: unknown, request: NextRequest) => {
  logger.error('Request error:', error);
  // Always dump to console so the real cause is visible in the server terminal
  console.error('❌ Full error details:', JSON.stringify(error, null, 2));

  // Zod validation errors
  if (error instanceof ZodError) {
    const errors: Record<string, string[]> = {};
    error.errors.forEach((err: any) => {
      const path = err.path.join('.');
      if (!errors[path]) {
        errors[path] = [];
      }
      errors[path].push(err.message);
    });
    console.error('❌ Validation errors:', errors);
    return validationErrorResponse(errors);
  }

  // Database errors
  if (error instanceof DatabaseError) {
    logger.error('Database error:', error);
    return errorResponse('A database error occurred', 400);
  }

  // Supabase PostgrestError (plain object with code/message/details) — NOT always an Error instance
  if (error && typeof error === 'object' && 'code' in error && 'message' in error) {
    const pgErr = error as { code: string; message: string; details?: string; hint?: string };
    console.error(`❌ Supabase error [${pgErr.code}]: ${pgErr.message} | details: ${pgErr.details ?? '-'} | hint: ${pgErr.hint ?? '-'}`);
    return errorResponse(`Database error: ${pgErr.message}`, 400);
  }

  // Standard errors — log the real message but return a generic one (SEC-15)
  if (error instanceof Error) {
    logger.error('Unhandled error:', error);
    // Surface validation-like messages that are safe to show to the caller
    const safeMessagePatterns = [
      /^A \w+ with this email already exists$/,
      /^No valid fields to update$/,
      /^File .+$/,
      /^Category .+$/,
    ];
    const isSafe = safeMessagePatterns.some(p => p.test(error.message));
    return errorResponse(isSafe ? error.message : 'An unexpected error occurred', 400);
  }

  // Unknown errors
  console.error('❌ Unknown error type:', typeof error, error);
  return serverErrorResponse('An unexpected error occurred');
};

export const withErrorHandler = <T>(
  handler: (request: NextRequest, context?: any) => Promise<T>
) => {
  return async (request: NextRequest, context?: any): Promise<T | Response> => {
    const origin = request.headers.get('origin');
    try {
      const result = await handler(request, context);
      // Add CORS headers to every successful response
      if (result instanceof NextResponse) {
        return addCorsHeaders(result, origin) as any;
      }
      return result;
    } catch (error) {
      const errResp = handleError(error, request);
      return addCorsHeaders(errResp, origin);
    }
  };
};
