import React, { createContext, useContext } from 'react';
import { useMemo, useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { getToken, storeToken, storeSessionData, getSessionData, clearSessionData, logout as apiLogout } from '../api';
import { getUserFromToken, isTokenExpired } from '../utils/jwt';
import { getUserProfile } from '../api/userProfileService.js';
import { validateSession } from '../api/authService.js';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [sessionData, setSessionData] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Initialize authentication state on mount
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    setIsInitializing(true);

    try {
      // Check for stored session data first
      const storedSessionData = getSessionData();
      const token = getToken();

      if (storedSessionData && token) {
        // Check if the stored session has expired
        if (storedSessionData.expireAt) {
          const expireDate = new Date(storedSessionData.expireAt);
          const now = new Date();
          
          if (now >= expireDate) {
            await handleLogout(true);
            return;
          }
        }

        // Validate session with backend
        try {
          const freshSessionData = await validateSession();
          
          // Update session data and user state
          setSessionData(freshSessionData);
          setUser({
            id: freshSessionData.userId,
            email: freshSessionData.email,
            role: freshSessionData.roleName,
            name: freshSessionData.fullName || freshSessionData.email?.split('@')[0] || 'User',
            fullName: freshSessionData.fullName,
            status: freshSessionData.status,
            createdAt: freshSessionData.createdAt,
            updatedAt: freshSessionData.updatedAt
          });
          
          // Store updated session data
          storeSessionData(freshSessionData);
        } catch (validationError) {
          console.warn('Session validation failed:', validationError);
          // Session is invalid, clear it
          await handleLogout(true);
        }
      } else if (token) {
        // Try to decode existing token as fallback
        try {
          if (!isTokenExpired(token)) {
            const userFromToken = getUserFromToken(token);
            if (userFromToken) {
              setUser(userFromToken);
              
              // Try to get complete profile
              try {
                const profileData = await getUserProfile(userFromToken.id);
                const completeUserData = {
                  ...userFromToken,
                  name: profileData.fullName || profileData.name || userFromToken.name || userFromToken.email?.split('@')[0] || 'User',
                  fullName: profileData.fullName || 'User',
                  email: profileData.email || userFromToken.email,
                  role: profileData.roleName || userFromToken.role,
                  statusId: profileData.statusId,
                  createdAt: profileData.createdAt,
                  updatedAt: profileData.updatedAt
                };
                setUser(completeUserData);
              } catch (profileError) {
                console.warn('Failed to fetch user profile:', profileError);
              }
            }
          } else {
            await handleLogout(true);
          }
        } catch (tokenError) {
          console.error('Error processing token:', tokenError);
          await handleLogout(true);
        }
      }
    } catch (error) {
      console.error('Error during auth initialization:', error);
      await handleLogout(true);
    } finally {
      setIsInitializing(false);
    }
  };

  const login = async (userData, token, sessionResponse) => {
    try {
      // Store the JWT token and session data
      if (token) {
        storeToken(token);
        
        if (sessionResponse) {
          // Store session data for persistent login
          storeSessionData(sessionResponse);
          setSessionData(sessionResponse);
        }
        
        // If we have a real JWT token (not a mock token), decode it to get actual user info
        if (token && token.includes('.') && !token.startsWith('mock-')) {
          const userFromToken = getUserFromToken(token);
          
          if (userFromToken) {
            // Fetch complete user profile from backend
            try {
              const profileData = await getUserProfile(userFromToken.id);
              
              // Update user with complete profile data
              const completeUserData = {
                ...userFromToken,
                name: profileData.fullName || profileData.name || userFromToken.name || userFromToken.email?.split('@')[0] || 'User',
                fullName: profileData.fullName || 'User',
                email: profileData.email || userFromToken.email,
                role: profileData.roleName || userFromToken.role,
                statusId: profileData.statusId,
                createdAt: profileData.createdAt,
                updatedAt: profileData.updatedAt
              };
              
              setUser(completeUserData);
              return completeUserData;
            } catch (profileError) {
              console.warn('Failed to fetch user profile, using token data:', profileError);
              // Ensure we have at least a name even if profile fetch fails
              const fallbackUserData = {
                ...userFromToken,
                name: userFromToken.name || userFromToken.email?.split('@')[0] || 'User'
              };
              setUser(fallbackUserData);
              return fallbackUserData;
            }
          }
        }
      }
      
      // Fallback to provided user data for mock tokens or if decoding fails
      const enhancedUserData = {
        ...userData,
        name: userData.name || userData.email?.split('@')[0] || 'User'
      };
      setUser(enhancedUserData);
      return enhancedUserData;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = async (silent = false) => {
    
    try {
      if (!silent) {
        // Call API logout if not silent (during session validation failure, we don't want to call API)
        try {
          await apiLogout();
        } catch (apiError) {
          console.warn('API logout failed, continuing with local logout:', apiError);
        }
      }
    } finally {
      // Always clear local state and storage
      clearSessionData();
      apiLogout();
      setUser(null);
      setSessionData(null);
    }
  };

  const handleLogout = async (silent = false) => {
    await logout(silent);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  // Auto-logout when token expires
  useEffect(() => {
    if (sessionData?.expireAt && user) {
      const expireDate = new Date(sessionData.expireAt);
      const now = new Date();
      const timeUntilExpiry = expireDate.getTime() - now.getTime();
      
      if (timeUntilExpiry > 0) {
        // Set up auto-logout timer
        const logoutTimer = setTimeout(() => {
          handleLogout(false);
          
          // Show notification (you might want to use your notification system here)
          toast.warning('Session expired. Please login again.');
        }, timeUntilExpiry);
        
        return () => clearTimeout(logoutTimer);
      } else {
        // Token is already expired
        handleLogout(false);
      }
    }
  }, [sessionData, user]);

  const isAuthenticated = useMemo(() => {
    return !!user;
  }, [user]);

  const value = useMemo(() => ({
    user, 
    isAuthenticated, 
    isInitializing,
    sessionData,
    login, 
    logout: () => handleLogout(false), 
    updateUser 
  }), [user, isAuthenticated, isInitializing, sessionData]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
