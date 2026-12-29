
import {
  useState,
  useEffect,
  useCallback,
} from "react";

import { AuthContext } from "./authContext";
import { authService } from "../services/auth.service";
import api from "../services/api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Initial authentication check
  useEffect(() => {
    let active = true;

    const interceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (active && error.response?.status === 401) {
          setUser(null);
        }

        return Promise.reject(error);
      }
    );

    authService
      .getMe()
      .then((data) => {
        if (!active) return;

        setUser(data.user);
        setAuthError(null);
      })
      .catch((error) => {
        if (!active) return;

        setUser(null);

        if (error.response?.status !== 401) {
          setAuthError(
            "Unable to connect to SpendWise. Please try again."
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      api.interceptors.response.eject(interceptor);
    };
  }, []);

  // Manual authentication retry
  const checkAuth = useCallback(async () => {
    setLoading(true);
    setAuthError(null);

    try {
      const data = await authService.getMe();

      setUser(data.user);
    } catch (error) {
      setUser(null);

      if (error.response?.status !== 401) {
        setAuthError(
          "Unable to connect to SpendWise. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Register
  const register = async (formData) => {
    const data = await authService.register(formData);

    setUser(data.user);
    setAuthError(null);

    return data;
  };

  // Login
  const login = async (formData) => {
    const data = await authService.login(formData);

    setUser(data.user);
    setAuthError(null);

    return data;
  };

  // Google Login
const googleLogin = useCallback(async (credential) => {
  const data = await authService.googleLogin(credential);

  setUser(data.user);
  setAuthError(null);

  return data;
}, []);

  // Logout
  const logout = async () => {
    await authService.logout();

    setUser(null);
    setAuthError(null);
  };

  // Logout from all devices
  const logoutAll = async () => {
    await authService.logoutAll();

    setUser(null);
    setAuthError(null);
  };


  const linkGoogleAccount = useCallback(async (formData) => {
  const data = await authService.linkGoogleAccount(
    formData
  );

  setUser(data.user);
  setAuthError(null);

  return data;
}, []);

  return (
  
  <AuthContext.Provider
    value={{
      user,
      loading,
      authError,
      isAuthenticated: Boolean(user),
      register,
      login,
      logout,
      logoutAll,
      checkAuth,
      googleLogin,
      linkGoogleAccount,
    }}
  >
    {children}
  </AuthContext.Provider>

  );
}


