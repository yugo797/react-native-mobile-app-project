import React, { createContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';
const API_URL = 'http://10.0.201.5:8000';
// 'http://10.0.201.5:8000'
// http://10.0.2.2:8000'
import axios from 'axios';

const AuthContext = createContext();

const parseJWT = token => {
  try {
    const base64payload = token.split('.')[1];
    const payload = JSON.parse(atob(base64payload));
    return payload;
  } catch (err) {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loadingInitial, setLoadingInitial] = useState(true);

  const loadFromStorage = async () => {
    try {
      const access = await AsyncStorage.getItem('accessToken');
      const refresh = await AsyncStorage.getItem('refreshToken');

      if (!access || !refresh) {
        setLoadingInitial(false);
        return;
      }
      const payload = parseJWT(access);
      const userId =
        payload && (payload.user_id || payload.userId || payload.id);

      if (userId) {
        try {
          const resp = await api.get(`users/${userId}/`);
          setUser(resp.data);
        } catch (err) {
          console.warn('couldnt fetch user ', err.message);
          setUser(null);
        }
      }
    } catch (err) {
      console.warn('loadfronstorage error', err.message);
      setUser(null);
    } finally {
      setLoadingInitial(false);
    }
  };

  useEffect(() => {
    loadFromStorage();
  }, []);

  const login = async (username, password) => {
    try {
      const resp = await axios.post(API_URL + '/api/token/', {
        username,
        password,
      });
      const { access, refresh } = resp.data;
      await AsyncStorage.setItem('accessToken', access);
      await AsyncStorage.setItem('refreshToken', refresh);

      const payload = parseJWT(access);
      const userId =
        payload && (payload.user_id || payload.userId || payload.id);
      if (userId) {
        const profile = await api.get(`users/${userId}/`);
        setUser(profile.data);
      } else {
        setUser({ username });
      }

      return { ok: true };
    } catch (err) {
      console.warn('login error', err?.response?.data || err.message);
      return { ok: false, error: err?.response?.data || err.message };
    }
  };

  const register = async ({ username, email, password, full_name }) => {
    try {
      const resp = await api.post('auth/register/', {
        username,
        email,
        password,
        full_name,
      });
      if (resp.data.access && resp.data.refresh) {
        await AsyncStorage.setItem('accessToken', resp.data.access);
        await AsyncStorage.setItem('refreshToken', resp.data.refresh);
      }
      if (resp.data.user) {
        setUser(resp.data.user);
      }
      return { ok: true };
    } catch (err) {
      console.warn('register error', err?.response?.data || err.message);
      return { ok: false, error: err?.response?.data || err.message };
    }
  };

  const refreshUser = async () => {
    try {
      const access = await AsyncStorage.getItem('accessToken');
      if (!access) return;
      const payload = parseJWT(access);
      const userId =
        payload && (payload.user_id || payload.userId || payload.id);
      if (userId) {
        const resp = await api.get(`users/${userId}/`);
        setUser(resp.data);
      }
    } catch (err) {
      console.warn('refreshUser error', err.message);
      setUser(null);
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('accessToken');
    await AsyncStorage.removeItem('refreshToken');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        login,
        register,
        refreshUser,
        logout,
        loadingInitial,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
