import { createContext, useContext, useMemo, useState } from 'react';
import api from '../services/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('stacklab_user')); } catch { return null; }
  });
  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('stacklab_token', data.data.token);
    localStorage.setItem('stacklab_user', JSON.stringify(data.data.user));
    setUser(data.data.user);
  };
  const logout = () => { localStorage.removeItem('stacklab_token'); localStorage.removeItem('stacklab_user'); setUser(null); };
  const value = useMemo(() => ({ user, login, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
