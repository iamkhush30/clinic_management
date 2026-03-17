import React, { useState } from 'react';
import { AuthContext } from './auth-context';
import { authService } from '../services/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('clinic_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = async (username, password) => {
    const response = await authService.login(username, password);
    const token = response?.token || response?.accessToken || response?.jwt || '';
    const userPayload = response?.user || response?.data?.user || response;
    const role = userPayload?.role;

    if (!role) {
      throw new Error('Invalid credentials');
    }

    const userData = {
      id: userPayload?.id || userPayload?._id || username,
      name: userPayload?.name || userPayload?.fullName || username,
      email: userPayload?.email || username,
      role,
      clinicId: userPayload?.clinicId || userPayload?.clinic?.id || '',
      clinicName: userPayload?.clinicName || userPayload?.clinic?.name || '',
      clinicCode: userPayload?.clinicCode || userPayload?.clinic?.code || '',
      token
    };

    setUser(userData);
    localStorage.setItem('clinic_user', JSON.stringify(userData));
    return userData;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('clinic_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
