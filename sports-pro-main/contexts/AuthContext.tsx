"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI, setAuthToken, removeAuthToken, setUser, getUser } from '@/lib/api';

interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  age?: number;
  sport?: string;
  experience?: string;
  fitnessLevel?: string;
  goals?: string[];
  location?: string;
  bio?: string;
  avatar?: string;
  isEmailVerified?: boolean;
  role?: string;
  preferences?: any;
  stats?: any;
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on app start
    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        const savedUser = getUser();
        
        if (token && savedUser) {
          // Verify token is still valid
          const response = await authAPI.getMe();
          const userData = response.data.user;
          // Ensure we have both id and _id for compatibility
          if (userData._id && !userData.id) {
            userData.id = userData._id;
          }
          setUserState(userData);
          setUser(userData);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        removeAuthToken();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await authAPI.login({ email, password });
      const { token, user } = response.data;
      
      // Ensure we have both id and _id for compatibility
      if (user._id && !user.id) {
        user.id = user._id;
      }
      
      setAuthToken(token);
      setUser(user);
      setUserState(user);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const register = async (userData: any) => {
    try {
      const response = await authAPI.register(userData);
      const { token, user } = response.data;
      
      // Ensure we have both id and _id for compatibility
      if (user._id && !user.id) {
        user.id = user._id;
      }
      
      setAuthToken(token);
      setUser(user);
      setUserState(user);
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  };

  const logout = () => {
    removeAuthToken();
    setUserState(null);
  };

  const updateUser = async (userData: Partial<User>) => {
    try {
      if (user) {
        // Call the backend API to update user
        const response = await fetch(`http://localhost:5001/api/users/${user._id || user.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(userData)
        });

        if (response.ok) {
          const updatedUserData = await response.json();
          const updatedUser = { ...user, ...updatedUserData.user };
          setUserState(updatedUser);
          setUser(updatedUser);
        } else {
          throw new Error('Failed to update user');
        }
      }
    } catch (error) {
      console.error('Update user error:', error);
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 