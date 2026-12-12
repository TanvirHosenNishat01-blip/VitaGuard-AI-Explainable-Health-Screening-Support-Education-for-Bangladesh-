import React, { createContext, useContext, useEffect, useState } from 'react';
import API from '../services/api';
import { clearAvatarCache } from '../components/ui/UserAvatar';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('token') || localStorage.getItem('access_token') || null;
  });

  const [avatarVersion, setAvatarVersion] = useState(0);

  const updateUserProfile = (partial) => {
    setUser((prev) => {
      const next = { ...(prev || {}), ...(partial || {}) };
      try {
        localStorage.setItem('user', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const bumpAvatarVersion = (userId = null) => {
    clearAvatarCache(userId);
    setAvatarVersion((v) => v + 1);
  };

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    API.get('/api/auth/me')
      .then((res) => {
        if (!active || !res.data) return;
        updateUserProfile({
          id: res.data.id,
          username: res.data.username,
          full_name: res.data.full_name || res.data.name || res.data.username,
          name: res.data.name || res.data.full_name || res.data.username,
          role: String(res.data.role || '').toLowerCase(),
          verification_status: res.data.verification_status,
          specialty: res.data.specialty,
          workplace: res.data.workplace,
          bmdc_number: res.data.bmdc_number,
          has_avatar: Boolean(res.data.has_avatar),
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token]);

  const login = (userData, userToken, role, fullName, verificationStatus, extra = {}) => {
    const cleanRole = String(role || 'patient').toLowerCase().trim();
    const userObj =
      typeof userData === 'string'
        ? { username: userData, role: cleanRole, full_name: fullName || userData, ...extra }
        : {
            ...userData,
            ...extra,
            role: cleanRole,
            full_name: fullName || userData?.full_name || userData?.name || userData?.username,
          };
    if (verificationStatus) userObj.verification_status = verificationStatus;

    setUser(userObj);
    setToken(userToken);
    localStorage.setItem('user', JSON.stringify(userObj));
    localStorage.setItem('userRole', cleanRole);
    localStorage.setItem('token', userToken);
    localStorage.setItem('access_token', userToken);
    setAvatarVersion((v) => v + 1);
  };

  const logout = () => {
    clearAvatarCache();
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('userRole');
    localStorage.removeItem('token');
    localStorage.removeItem('access_token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated: !!token,
        avatarVersion,
        updateUserProfile,
        bumpAvatarVersion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export default AuthContext;
