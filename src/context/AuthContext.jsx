import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('attire_token');
    if (!token) {
      setUser(null);
      setShop(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setShop(data.shop || null);
    } catch {
      localStorage.removeItem('attire_token');
      setUser(null);
      setShop(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('attire_token', data.token);
    setUser(data.user);
    setShop(data.shop || null);
    return data;
  };

  const registerCustomer = async (payload) => {
    const { data } = await api.post('/auth/register/customer', payload);
    localStorage.setItem('attire_token', data.token);
    setUser(data.user);
    setShop(null);
    return data;
  };

  const registerShopkeeper = async (formData) => {
    const { data } = await api.post('/auth/register/shopkeeper', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    localStorage.setItem('attire_token', data.token);
    setUser(data.user);
    setShop(data.shop || null);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('attire_token');
    setUser(null);
    setShop(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        shop,
        loading,
        login,
        registerCustomer,
        registerShopkeeper,
        logout,
        refreshUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
