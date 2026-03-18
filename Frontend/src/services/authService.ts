import api from './api';

/**
 * Authentication API Service
 * All authentication-related API calls
 */

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  role?: string;
}

export interface AuthResponse {
  user: {
    id: string;
    username: string;
    email: string;
    role: string;
  };
  token: string;
  refreshToken?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  created_at?: string;
  updated_at?: string;
}

class AuthService {
  /**
   * Login user
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    // Token is transmitted via HttpOnly cookie set by the backend (SEC-4).
    // Do NOT store it in localStorage — that would expose it to XSS.
    return response.data;
  }

  /**
   * Register new user
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', data);
    // Token is transmitted via HttpOnly cookie — do NOT store in localStorage.
    return response.data;
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout'); // backend clears the HttpOnly cookie
    } catch {
      // Ignore errors — still clear local storage
    } finally {
      // Remove only the non-sensitive user profile data, not tokens
      localStorage.removeItem('bmdc-user');
      localStorage.removeItem('user');
    }
  }

  /**
   * Get current user
   */
  async getCurrentUser(): Promise<User> {
    const response = await api.get<User>('/auth/me');
    return response.data;
  }

  /**
   * Refresh authentication token
   * TODO: Backend endpoint not yet implemented
   */
  async refreshToken(): Promise<{ token: string }> {
    // const refreshToken = localStorage.getItem('refresh_token');
    // const response = await api.post<{ token: string }>('/auth/refresh', {
    //   refreshToken,
    // });
    // 
    // if (response.data.token) {
    //   localStorage.setItem('auth_token', response.data.token);
    // }
    // 
    // return response.data;
    throw new Error('Refresh token endpoint not yet implemented in backend');
  }

  /**
   * Change password
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await api.post('/auth/change-password', { currentPassword, newPassword });
  }

  /**
   * Request password reset
   * TODO: Backend endpoint not yet implemented
   */
  async requestPasswordReset(email: string): Promise<void> {
    // await api.post('/auth/forgot-password', { email });
    throw new Error('Password reset endpoint not yet implemented in backend');
  }

  /**
   * Reset password with token
   * TODO: Backend endpoint not yet implemented
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    // await api.post('/auth/reset-password', {
    //   token,
    //   newPassword,
    // });
    throw new Error('Reset password endpoint not yet implemented in backend');
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    // Can no longer check the HttpOnly cookie from JS.
    // Use the presence of user profile data as a proxy.
    return !!localStorage.getItem('bmdc-user');
  }

  /**
   * Get stored token
   */
  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }
}

export const authService = new AuthService();
export default authService;
