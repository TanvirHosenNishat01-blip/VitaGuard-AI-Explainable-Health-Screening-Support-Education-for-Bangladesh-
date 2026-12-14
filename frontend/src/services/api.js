import axios from 'axios';

// Use the website origin so local and tunneled requests share the API proxy.
const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token') || localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const getApiError = (err, defaultMsg = 'Something went wrong') => {
  return err.response?.data?.detail || defaultMsg;
};

export default API;
