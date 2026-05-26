import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('tt_token') || null);
  const [loading, setLoading] = useState(true);

  // Configure Axios defaults when token changes
  useEffect(() => {
    if (token) {
      localStorage.setItem('tt_token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      localStorage.removeItem('tt_token');
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Check current user session on reload
  useEffect(() => {
    const fetchMe = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        // Adjust endpoint URL if needed, we'll configure a global API base path
        const response = await axios.get((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/auth/me');
        setUser(response.data);
      } catch (error) {
        console.error('Session verification failed:', error);
        // Clear expired or invalid token
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchMe();
  }, [token]);

  // Login handler
  const login = (userData) => {
    setToken(userData.token);
    setUser({
      id: userData.id,
      username: userData.username,
      email: userData.email,
      bio: userData.bio,
      profileImage: userData.profileImage,
    });
  };

  // Logout handler
  const logout = () => {
    setToken(null);
    setUser(null);
  };

  // Update user profile info
  const updateUser = (updatedData) => {
    setUser((prev) => (prev ? { ...prev, ...updatedData } : null));
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    updateUser,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
