import { createContext, useContext, useEffect, useState } from "react";
import { apiLogin, apiMe, apiSignup, clearToken, setToken } from "../lib/authClient";
import { clearLocalData, pullData } from "../lib/sync";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// State machine:
//   loading            → checking session
//   configured: false  → no DATABASE_URL; app runs local-only, no login
//   configured, !user  → show the login/signup screen
//   configured, user   → signed in
export function AuthProvider({ children }) {
  const [state, setState] = useState({ loading: true, configured: true, user: null });

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const body = await apiMe();
        if (!alive) return;
        if (body.configured === false) {
          setState({ loading: false, configured: false, user: null });
        } else if (body.user) {
          await pullData();
          if (alive) setState({ loading: false, configured: true, user: body.user });
        } else {
          setState({ loading: false, configured: true, user: null });
        }
      } catch {
        // configured but no / invalid token, or a transient error → show login
        clearToken();
        if (alive) setState({ loading: false, configured: true, user: null });
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const enter = async (fn, email, password) => {
    const body = await fn(email, password);
    if (body.token) setToken(body.token);
    clearLocalData();
    await pullData();
    setState({ loading: false, configured: true, user: body.user });
  };

  const login = (email, password) => enter(apiLogin, email, password);
  const signup = (email, password) => enter(apiSignup, email, password);
  const logout = () => {
    clearToken();
    clearLocalData();
    setState({ loading: false, configured: true, user: null });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, signup, logout }}>{children}</AuthContext.Provider>
  );
}
