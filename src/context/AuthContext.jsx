import { createContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { initSocket, disconnectSocket } from '../api/socket';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('studysync_token');
    if (!token) { setLoading(false); return; }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data);
      initSocket(token);
    } catch {
      localStorage.removeItem('studysync_token');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  // Login: email+password se API call, token save karo
  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('studysync_token', data.token);
    setUser(data.user);
    initSocket(data.token);
    return data;
  };

  // Signup: form data se API call
  const signup = async (form) => {
    const { data } = await api.post('/auth/signup', form);
    localStorage.setItem('studysync_token', data.token);
    setUser(data.user);
    initSocket(data.token);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('studysync_token');
    setUser(null);
    disconnectSocket();
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
