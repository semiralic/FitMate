import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { api, setToken } from './api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const t = await SecureStore.getItemAsync('token');
        if (t) {
          setToken(t);
          setUser(await api.me());
        }
      } catch {
        setToken(null);
        await SecureStore.deleteItemAsync('token').catch(() => {});
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const finish = async (res) => {
    setToken(res.access_token);
    await SecureStore.setItemAsync('token', res.access_token);
    setUser(res.user);
  };

  const value = {
    user,
    loading,
    login: async (email, password) => finish(await api.login({ email, password })),
    register: async (full_name, email, password) => finish(await api.register({ full_name, email, password })),
    logout: async () => {
      setToken(null);
      await SecureStore.deleteItemAsync('token').catch(() => {});
      setUser(null);
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
