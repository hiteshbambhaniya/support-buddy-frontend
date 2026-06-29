import { jwtDecode } from './jwtDecode';

/**
 * Decode JWT token payload (without verification — server does that)
 */
export function getUserFromToken(token) {
  try {
    const payload = jwtDecode(token);
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return null; // Token expired
    }
    return payload;
  } catch {
    return null;
  }
}

/**
 * Check if user has one of the required roles
 */
export function hasRole(user, roles) {
  if (!user || !user.role) return false;
  return roles.includes(user.role);
}
