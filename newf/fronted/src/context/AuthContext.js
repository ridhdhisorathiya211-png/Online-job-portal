import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getDefaultRoute } from '../utils/roleRoutes';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const clearAuthState = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const redirectByRole = (role) => {
    navigate(getDefaultRoute(role));
  };

  const persistAuth = ({ token, user: authenticatedUser }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(authenticatedUser));
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(authenticatedUser);
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    const validateSession = async () => {
      if (!token || !userData) {
        setLoading(false);
        return;
      }

      try {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        const response = await axios.get('/api/auth/me');
        const authenticatedUser = response.data.user;
        localStorage.setItem('user', JSON.stringify(authenticatedUser));
        setUser(authenticatedUser);
      } catch (error) {
        clearAuthState();
      } finally {
        setLoading(false);
      }
    };

    validateSession();
  }, []);

  const login = async (email, password, options = {}) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      const { token, user } = response.data;

      if (options.requiredRole && user.role !== options.requiredRole) {
        const roleError = new Error(`Unauthorized. You must be an ${options.requiredRole} to log in.`);
        roleError.response = {
          data: {
            message: `Unauthorized. You must be an ${options.requiredRole} to log in.`
          }
        };
        throw roleError;
      }

      persistAuth({ token, user });
      toast.success('Login successful!');

      if (options.redirect !== false) {
        redirectByRole(user.role);
      }

      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post('/api/auth/register', userData);
      const { token, user } = response.data;

      persistAuth({ token, user });
      toast.success('Registration successful!');

      // Redirect to appropriate dashboard
      navigate('/dashboard');

      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
      throw error;
    }
  };

  const logout = () => {
    clearAuthState();
    navigate('/');
    toast.info('Logged out successfully');
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await axios.put('/api/users/profile', profileData);
      const updatedUser = response.data.user;

      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      toast.success('Profile updated successfully');

      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Profile update failed');
      throw error;
    }
  };

  const value = {
    user,
    login,
    register,
    logout,
    updateProfile,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
