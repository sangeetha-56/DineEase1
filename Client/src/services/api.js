import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Attach the JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dineease_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token has expired, send the user back to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isAuthCall = err.config?.url?.startsWith('/auth');
    if (err.response?.status === 401 && !isAuthCall && localStorage.getItem('dineease_token')) {
      localStorage.removeItem('dineease_token');
      localStorage.removeItem('dineease_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const errMsg = (err) => err.response?.data?.message || 'Something went wrong. Please try again.';
export const imgSrc = (path) => path || '';
export const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
export const fmtDate = (d) => new Date(d + (d.length === 10 ? 'T00:00:00' : '')).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const fmtDateTime = (d) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export const fmtTime = (t) => { const [h, m] = t.split(':').map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };

// Keep these in sync with Server/config/constants.js
export const TIME_SLOTS = ['12:00', '13:30', '15:00', '17:00', '18:30', '20:00', '21:30'];
export const CATEGORIES = ['Starters', 'Main Course', 'Desserts', 'Beverages'];
export const TAX_RATE = 0.05;

export default api;
