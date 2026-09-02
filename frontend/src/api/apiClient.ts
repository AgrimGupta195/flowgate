import axios from 'axios';

export const apiClient = axios.create({
  baseURL: 'http://localhost:3000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  // Mock request ID for the gateway middleware
  config.headers['x-request-id'] = Math.random().toString(36).substring(7);
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
