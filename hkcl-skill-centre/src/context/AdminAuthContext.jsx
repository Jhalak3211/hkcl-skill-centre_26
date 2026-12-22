import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { apiRequest, setUnauthorizedHandler } from '../services/api.js';

const AdminAuthContext = createContext(null);
const SESSION_EXPIRED_MESSAGE = 'Session expired. Please sign in again.';

/**
 * In-memory Admin Authentication Context.
 * - Stores JWT access token strictly in React state / ref (NEVER localStorage or sessionStorage).
 * - Calls GET /api/admin/auth/me only when a token is currently held in memory.
 * - Automatically clears auth state once on 401 from protected /api/admin/* requests.
 */
export function AdminAuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const [sessionMessage, setSessionMessage] = useState('');
  const tokenRef = useRef(null);
  const handlingUnauthorizedRef = useRef(false);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  const clearSession = useCallback(() => {
    tokenRef.current = null;
    setToken(null);
    setAdmin(null);
  }, []);

  const clearSessionMessage = useCallback(() => {
    setSessionMessage('');
  }, []);

  const clearSessionWithMessage = useCallback(
    (message = '') => {
      handlingUnauthorizedRef.current = false;
      clearSession();
      setSessionMessage(message);
    },
    [clearSession]
  );

  // Register global 401 handler for protected /api/admin/* requests (excluding login)
  useEffect(() => {
    setUnauthorizedHandler(() => {
      // Guard against duplicate parallel 401s and avoid loops when already signed out
      if (!tokenRef.current || handlingUnauthorizedRef.current) return;
      handlingUnauthorizedRef.current = true;
      clearSession();
      setSessionMessage(SESSION_EXPIRED_MESSAGE);
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [clearSession]);

  const refreshSession = useCallback(async () => {
    const activeToken = tokenRef.current;
    if (!activeToken) {
      setAdmin(null);
      return null;
    }

    setIsChecking(true);
    try {
      const res = await apiRequest('/admin/auth/me', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res?.success && res.admin) {
        setAdmin(res.admin);
        return res.admin;
      }
      clearSession();
      return null;
    } catch {
      clearSession();
      return null;
    } finally {
      setIsChecking(false);
    }
  }, [clearSession]);

  // Verify token against /me only if a token exists in current memory
  useEffect(() => {
    if (token && !admin) {
      refreshSession();
    }
  }, [token, admin, refreshSession]);

  const login = useCallback(async ({ email, password }) => {
    const res = await apiRequest('/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (!res?.success || !res.accessToken || !res.admin) {
      throw new Error(res?.message || 'Unable to sign in.');
    }

    handlingUnauthorizedRef.current = false;
    setSessionMessage('');
    tokenRef.current = res.accessToken;
    setToken(res.accessToken);
    setAdmin(res.admin);
    return res.admin;
  }, []);

  const logout = useCallback(async () => {
    const activeToken = tokenRef.current;
    try {
      if (activeToken) {
        await apiRequest('/admin/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${activeToken}` },
        });
      }
    } catch {
      // Clear local in-memory session even if network call fails
    } finally {
      handlingUnauthorizedRef.current = false;
      setSessionMessage('');
      clearSession();
    }
  }, [clearSession]);

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        token,
        isAuthenticated: Boolean(token && admin),
        isChecking,
        sessionMessage,
        clearSessionMessage,
        clearSessionWithMessage,
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
}
