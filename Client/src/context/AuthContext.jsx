import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('dineease_user') || 'null'));
  const [loading, setLoading] = useState(!!localStorage.getItem('dineease_token'));

  const save = (u) => { setUser(u); localStorage.setItem('dineease_user', JSON.stringify(u)); };

  // On page load, confirm the saved token is still valid and refresh the profile
  useEffect(() => {
    if (!localStorage.getItem('dineease_token')) return;
    api.get('/profile/me')
      .then((res) => save(res.data))
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, []);

  const handleAuth = (data) => {
    localStorage.setItem('dineease_token', data.token);
    save(data.user);
    return data.user;
  };

  const login = async (email, password) => handleAuth((await api.post('/auth/login', { email, password })).data);
  const register = async (form) => handleAuth((await api.post('/auth/register', form)).data);
  const logout = () => {
    localStorage.removeItem('dineease_token');
    localStorage.removeItem('dineease_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser: save, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}
