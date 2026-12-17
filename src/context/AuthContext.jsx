import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const USER_KEY = 'hostelEaseUser';
const TOKEN_KEY = 'hostelEaseToken';
function readSession() {
  try {
    const user = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    const token = localStorage.getItem(TOKEN_KEY);
    return user && token ? { user, token } : { user: null, token: null };
  } catch { return { user: null, token: null }; }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);
  function login({ user, token }) {
    if (!user || !token) throw new Error('The server did not return a valid login session.');
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_KEY, token);
    setSession({ user, token });
  }
  function logout() {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    setSession({ user: null, token: null });
  }
  const value = useMemo(() => ({ ...session, login, logout }), [session]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
