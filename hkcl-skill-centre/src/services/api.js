/**
 * Central API Client Configuration
 * ---------------------------------------------------------------------------
 * Provides an environment-based base URL and consistent fetch wrapper
 * for backend integration.
 *
 * In production or development, set VITE_API_BASE_URL in your .env file:
 *   VITE_API_BASE_URL=https://api.hkclsirsa.in/api
 */

export const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || '/api';

let unauthorizedHandler = null;

/**
 * Registers a callback invoked on HTTP 401 from protected /api/admin/* endpoints
 * (excluding /api/admin/auth/login). Keeps auth state strictly in memory.
 */
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = typeof fn === 'function' ? fn : null;
}

export function isProtectedAdminEndpoint(endpoint = '') {
  let pathname = String(endpoint);
  if (/^https?:\/\//i.test(pathname)) {
    try {
      pathname = new URL(pathname).pathname;
    } catch {
      return false;
    }
  }
  pathname = pathname.split('?')[0].split('#')[0];
  if (!pathname.startsWith('/')) pathname = `/${pathname}`;

  const isAdminPath =
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/api/admin' ||
    pathname.startsWith('/api/admin/');

  if (!isAdminPath) return false;

  const isLoginEndpoint =
    pathname === '/admin/auth/login' || pathname === '/api/admin/auth/login';

  return !isLoginEndpoint;
}

/**
 * Standard fetch helper with error handling and JSON parsing.
 *
 * @param {string} endpoint - API route (e.g. '/enquiries' or '/courses')
 * @param {RequestInit} [options] - Fetch configuration
 * @returns {Promise<any>}
 */
export async function apiRequest(endpoint, options = {}) {
  const url = endpoint.startsWith('http')
    ? endpoint
    : `${API_BASE_URL.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`;

  const defaultHeaders = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  const config = {
    credentials: 'include',
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);

    // Handle non-2xx HTTP responses
    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const errorData = await response.json();
          if (errorData && errorData.message) {
            errorMessage = errorData.message;
          }
        } else {
          errorMessage = response.statusText || errorMessage;
        }
      } catch {
        errorMessage = response.statusText || errorMessage;
      }

      // Only trigger global session clear on 401 from protected admin endpoints;
      // leave 403 as an inline authorization error.
      if (response.status === 401 && isProtectedAdminEndpoint(endpoint) && unauthorizedHandler) {
        unauthorizedHandler({ status: 401, endpoint, message: errorMessage });
      }

      const error = new Error(errorMessage);
      error.status = response.status;
      throw error;
    }

    // 204 No Content
    if (response.status === 204) {
      return null;
    }

    // If server returned HTML instead of JSON (e.g. SPA fallback to index.html)
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      const error = new Error('Backend service is currently not deployed or unavailable.');
      error.status = 503;
      throw error;
    }

    return await response.json();
  } catch (error) {
    console.warn(`API Request notice for [${config.method || 'GET'}] ${url}:`, error.message);
    throw error;
  }
}
