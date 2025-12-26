import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: '/api', // This will be proxied to your backend server via Vite
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// localStorage token storage for persistence
const TOKEN_KEY = 'auth_token';
const SESSION_KEY = 'session_data';

// Request interceptor to add JWT token to headers
api.interceptors.request.use(
  (config) => {
    // List of public endpoints that don't require authentication
    // Note: Only GET requests to /quizzes are public, POST/PUT/DELETE require auth
    const publicEndpoints = [
      '/auth/validate-magic-link',
      '/auth/magic-link/validate',
      '/auth/magic-link/activate',
      '/auth/magic-link/reset-password',
      '/auth/login',
      '/auth/accept-invite',
      '/auth/request-password-reset',
      '/assignments/validate-magic-link',
      '/assignments/assign-by-email',
      '/assignments/candidate/',  // Get assignments by candidate ID
      '/attempts/',  // All attempt endpoints (start, snapshot, etc.)
      '/attempt/',   // All attempt violation endpoints
      '/quiz-monitoring/',  // All quiz monitoring endpoints
      '/quiz-policies/',  // All quiz policy endpoints
      '/analytics/'  // All analytics endpoints
    ];
    
    // Check if the current request is to a public endpoint
    const isPublicEndpoint = publicEndpoints.some(endpoint => {
      if (!config.url) return false;
      // Check for exact match or if URL starts with the endpoint pattern
      return config.url === endpoint || 
             config.url.startsWith(endpoint + '/');
    }) || 
    // Allow GET requests to /quizzes, /quizzes/{id}/details, and /quizzes/{id}/questions as public
    (config.url && config.url.startsWith('/quizzes') && 
     config.method === 'GET' && 
     (config.url === '/quizzes' || 
      config.url.includes('/details') || 
      config.url.includes('/questions')));
    
    // Only add Authorization header if it's not a public endpoint
    if (!isPublicEndpoint) {
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for global error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common HTTP errors
    if (error.response) {
      const { status } = error.response;
      
      switch (status) {
        case 401:
          // Unauthorized - token might be expired
          // Only clear token for non-public endpoints to avoid clearing on public endpoint failures
          const publicEndpoints = [
            '/auth/validate-magic-link',
            '/auth/magic-link/validate',
            '/auth/magic-link/activate',
            '/auth/magic-link/reset-password',
            '/auth/login',
            '/auth/accept-invite',
            '/auth/request-password-reset',
            '/assignments/validate-magic-link',
            '/assignments/assign-by-email',
            '/assignments/candidate/',  // Get assignments by candidate ID
            '/attempts/',
            '/attempt/',
            '/quiz-monitoring/',
            '/quiz-policies/',
            '/analytics/'  // All analytics endpoints
          ];
          
          const isPublicEndpoint = publicEndpoints.some(endpoint => {
            if (!error.config?.url) return false;
            return error.config.url === endpoint || 
                   error.config.url.startsWith(endpoint + '/');
          }) ||
          // Allow GET requests to /quizzes, /quizzes/{id}/details, and /quizzes/{id}/questions as public
          (error.config?.url && error.config.url.startsWith('/quizzes') && 
           error.config.method === 'GET' && 
           (error.config.url === '/quizzes' || 
            error.config.url.includes('/details') || 
            error.config.url.includes('/questions')));
          
          if (!isPublicEndpoint) {
            // Clear stored token and session only for protected endpoints
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(SESSION_KEY);
          }
          break;
        case 403:
          // Forbidden - user doesn't have permission
          console.error('Access forbidden: insufficient permissions');
          break;
        case 404:
          // Not found
          console.error('Resource not found');
          break;
        case 500:
          // Server error
          console.error('Server error occurred');
          break;
        default:
          console.error('API Error:', error.response.data?.message || error.message);
      }
    } else if (error.request) {
      // Network error
      console.error('Network error: Please check your connection');
    } else {
      // Other errors
      console.error('Error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// JWT Token Management Functions
export const storeToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
};

export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const logout = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(SESSION_KEY);
};

// Session data management for persistent login
export const storeSessionData = (sessionData) => {
  if (sessionData) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      ...sessionData,
      storedAt: new Date().toISOString()
    }));
  }
};

export const getSessionData = () => {
  const sessionData = localStorage.getItem(SESSION_KEY);
  if (sessionData) {
    try {
      return JSON.parse(sessionData);
    } catch (error) {
      console.error('Error parsing session data:', error);
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
  }
  return null;
};

export const clearSessionData = () => {
  localStorage.removeItem(SESSION_KEY);
};

export default api;