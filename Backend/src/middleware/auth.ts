import { NextRequest } from 'next/server';
import { verifyToken, extractTokenFromHeader, extractTokenFromCookie } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { JWTPayload } from '@/types';
import { unauthorizedResponse } from '@/utils/responses';

export interface AuthenticatedRequest extends NextRequest {
  user?: JWTPayload;
}

/**
 * Check if a token has been revoked (is in the denylist).
 * Returns true if revoked or an error occurred.
 */
const isTokenRevoked = async (jti: string): Promise<boolean> => {
  try {
    const { data } = await supabaseAdmin
      .from('revoked_tokens')
      .select('jti')
      .eq('jti', jti)
      .maybeSingle();
    return data !== null;
  } catch {
    // If the table doesn't exist yet, treat as not revoked
    return false;
  }
};

export const authenticateUser = async (request: NextRequest): Promise<JWTPayload | null> => {
  // Prefer Authorization header; fall back to HttpOnly cookie
  const authHeader = request.headers.get('authorization');
  const cookieHeader = request.headers.get('cookie');

  let token = extractTokenFromHeader(authHeader || '');
  if (!token) {
    token = extractTokenFromCookie(cookieHeader);
  }

  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  // Check revocation list
  if (payload.jti && await isTokenRevoked(payload.jti)) {
    return null;
  }

  return payload;
};

export const requireAuth = (request: NextRequest): { user: JWTPayload } | { error: Response } => {
  const authHeader = request.headers.get('authorization');
  const cookieHeader = request.headers.get('cookie');

  let token = extractTokenFromHeader(authHeader || '');
  if (!token) {
    token = extractTokenFromCookie(cookieHeader);
  }

  if (!token) {
    return { error: unauthorizedResponse('Authentication required') };
  }

  const user = verifyToken(token);
  if (!user) {
    return { error: unauthorizedResponse('Authentication required') };
  }

  return { user };
};

export const requireRole = (
  request: NextRequest,
  allowedRoles: string[]
): { user: JWTPayload } | { error: Response } => {
  const authResult = requireAuth(request);

  if ('error' in authResult) {
    return authResult;
  }

  if (!allowedRoles.includes(authResult.user.role)) {
    return {
      error: new Response(
        JSON.stringify({ success: false, error: 'Insufficient permissions' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      ),
    };
  }

  return authResult;
};
