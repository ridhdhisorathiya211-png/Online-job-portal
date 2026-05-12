import axios from 'axios';
import { handleAuthRedirect } from './utils/handleAuthRedirect';

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    handleAuthRedirect(error);
    return Promise.reject(error);
  }
);
