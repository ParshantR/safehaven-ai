import { createContext, useContext, useEffect, useState } from "react";
import { apiGet, apiLogin, clearToken, getToken, setToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Only "loading" if a saved token must be checked first
  const [loading, setLoading] = useState(Boolean(getToken()));

  // On page load: if a token is saved, ask the backend who it belongs to
  useEffect(() => {
    if (!getToken()) return;
    apiGet("/auth/me")
      .then(setUser)
      .catch(() => clearToken()) // expired or invalid token
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const { access_token } = await apiLogin(email, password);
    setToken(access_token);
    const me = await apiGet("/auth/me");
    setUser(me);
    return me;
  }

  function logout() {
    clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}