// JWT utility functions for decoding and validating tokens

/**
 * Decode JWT token and return payload
 * @param {string} token - JWT token to decode
 * @returns {Object|null} Decoded token payload or null if invalid
 */
export const decodeJWT = (token) => {
  try {
    if (!token) return null;
    
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
};

/**
 * Check if JWT token is expired
 * @param {string} token - JWT token to check
 * @returns {boolean} True if expired, false otherwise
 */
export const isTokenExpired = (token) => {
  try {
    const payload = decodeJWT(token);
    if (!payload || !payload.exp) return true;
    
    const currentTime = Date.now() / 1000;
    return payload.exp < currentTime;
  } catch (error) {
    console.error('Error checking token expiration:', error);
    return true;
  }
};

/**
 * Get user info from JWT token
 * @param {string} token - JWT token
 * @returns {Object|null} User info object or null
 */
export const getUserFromToken = (token) => {
  const payload = decodeJWT(token);
  if (!payload) return null;
  
  // Extract name from email if name is generic or empty
  const extractedName = payload.email?.split('@')[0] || 'User';
  const finalName = (payload.name && payload.name !== 'User' && payload.name !== 'user')
    ? payload.name
    : extractedName;
  
  return {
    id: payload.userId || payload.sub || 'unknown',
    email: payload.sub || '',
    role: payload.role || 'user',
    name: finalName
  };
};