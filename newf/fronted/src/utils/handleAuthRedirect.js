import axios from 'axios';
import { getDefaultRoute } from './roleRoutes';

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch (error) {
    return null;
  }
};

export const handleAuthRedirect = (error) => {
  const status = error?.response?.status;
  const message = error?.response?.data?.message || '';

  if (status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];

    if (window.location.pathname !== '/login') {
      window.location.assign('/login');
    }

    return true;
  }

  if (status === 403 && /not authorized to access this route/i.test(message)) {
    const storedUser = getStoredUser();
    const targetRoute = getDefaultRoute(storedUser?.role);

    if (window.location.pathname !== targetRoute) {
      window.location.assign(targetRoute);
    }

    return true;
  }

  return false;
};
