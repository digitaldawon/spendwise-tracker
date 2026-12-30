import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import { AuthContext } from "./authContext";
import { authService } from "../services/auth.service";
import api from "../services/api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const userRef = useRef(null);
  const pendingCheck = useRef(null);
  const sessionVersion = useRef(0);

  const updateSession = useCallback((nextUser) => {
    sessionVersion.current += 1;
    pendingCheck.current = null;
    userRef.current = nextUser;

    setUser(nextUser);
    setAuthError(null);
    setLoading(false);
  }, []);

  const updateReportPreference = useCallback(
  async (enabled) => {

    const data =
      await authService.updateReportPreference(enabled);

    setUser((currentUser) =>
      currentUser?.id === data.user.id
        ? { ...currentUser, ...data.user }
        : currentUser
    );

    return data;
  },
  []
);

  const checkAuth = useCallback((options = {}) => {
    const background = options.background === true;

    if (pendingCheck.current) {
      return pendingCheck.current;
    }

    if (!background || !userRef.current) {
      setLoading(true);
      setAuthError(null);
    }

    const version = sessionVersion.current;

    const request = (async () => {
      try {
        const data = await authService.getMe();

        if (version !== sessionVersion.current) return;

        userRef.current = data.user;
        setUser(data.user);
        setAuthError(null);

      } catch (error) {
        if (version !== sessionVersion.current) return;

        if (error.response?.status === 401) {
          userRef.current = null;
          setUser(null);
          setAuthError(null);
        } else if (!userRef.current) {
          setAuthError(
            "Unable to connect to SpendWise. Please try again."
          );
        }

        // Keep an existing session on temporary
        // network or server failures.

      } finally {
        if (version === sessionVersion.current) {
          setLoading(false);
        }

        if (pendingCheck.current === request) {
          pendingCheck.current = null;
        }
      }
    })();

    pendingCheck.current = request;

    return request;
  }, []);

  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        const url = String(error.config?.url || "")
          .split("?")[0]
          .replace(/\/+$/, "");

        const excluded =
          /(?:^|\/)auth\/(me|login|register|google|forgot-password|reset-password|logout)$/.test(url);

        if (
          error.response?.status === 401 &&
          userRef.current &&
          !excluded
        ) {
          void checkAuth({ background: true });
        }

        return Promise.reject(error);
      }
    );

    const handleResume = () => {
      if (
        document.visibilityState === "visible" &&
        userRef.current
      ) {
        void checkAuth({ background: true });
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleResume
    );

    window.addEventListener("online", handleResume);

    void checkAuth();

    return () => {
      sessionVersion.current += 1;
      pendingCheck.current = null;

      api.interceptors.response.eject(interceptor);

      document.removeEventListener(
        "visibilitychange",
        handleResume
      );

      window.removeEventListener("online", handleResume);
    };
  }, [checkAuth]);

  const register = async (formData) => {
    const data = await authService.register(formData);

    updateSession(data.user);

    return data;
  };

  const login = async (formData) => {
    const data = await authService.login(formData);

    updateSession(data.user);

    return data;
  };

  const updateProfile = useCallback(async (formData) => {
  const data = await authService.updateProfile(formData);

  setUser((currentUser) =>
    currentUser?.id === data.user.id
      ? { ...currentUser, ...data.user }
      : currentUser
  );

  return data;
}, []);


  const googleLogin = useCallback(async (credential) => {
    const data = await authService.googleLogin(credential);

    updateSession(data.user);

    return data;
  }, [updateSession]);

  const logout = async () => {
    await authService.logout();

    updateSession(null);
  };

  const logoutAll = async () => {
    await authService.logoutAll();

    updateSession(null);
  };



  

  const linkGoogleAccount = useCallback(async (formData) => {
    const data = await authService.linkGoogleAccount(formData);

    updateSession(data.user);

    return data;
  }, [updateSession]);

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
        updateProfile,
        updateReportPreference,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}



