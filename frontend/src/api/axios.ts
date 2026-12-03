import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// প্রতিটি রিকোয়েস্টের সাথে সংরক্ষিত JWT Token যুক্ত করা
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('scjm_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;