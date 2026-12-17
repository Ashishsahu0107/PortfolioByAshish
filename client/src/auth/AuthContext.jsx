import { createContext, useContext, useState, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { authApi } from "../services/api";

const AUTH_STORAGE_KEY = "portfolio_admin_session_v1";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved =
        localStorage.getItem(AUTH_STORAGE_KEY) ||
        sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return null;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(() =>
    Boolean(user && user.token),
  );
  const [error, setError] = useState("");

  const isAuthenticated = Boolean(user && user.token);

  // Validate session on app launch without logging out on transient network errors
  useEffect(() => {
    let isMounted = true;
    if (!user?.token) {
      setIsInitializing(false);
      return;
    }

    authApi
      .me()
      .then((res) => {
        if (!isMounted) return;
        if (res?.user) {
          setUser((prev) => {
            if (!prev?.token) return prev;
            const updated = { ...prev, ...res.user, token: prev.token };
            try {
              if (localStorage.getItem(AUTH_STORAGE_KEY)) {
                localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
              } else if (sessionStorage.getItem(AUTH_STORAGE_KEY)) {
                sessionStorage.setItem(
                  AUTH_STORAGE_KEY,
                  JSON.stringify(updated),
                );
              }
            } catch {}
            return updated;
          });
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        // Only invalidate session when the server explicitly rejects the token
        if (err?.status === 401 || err?.status === 403) {
          logout();
        }
      })
      .finally(() => {
        if (isMounted) setIsInitializing(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email, password, rememberMe = true) => {
    setIsLoading(true);
    setError("");

    try {
      const response = await authApi.login(email, password);

      if (response.success && response.token) {
        const sessionPayload = {
          ...response.user,
          token: response.token,
        };

        setUser(sessionPayload);
        setIsLoading(false);

        try {
          if (rememberMe) {
            localStorage.setItem(
              AUTH_STORAGE_KEY,
              JSON.stringify(sessionPayload),
            );
          } else {
            sessionStorage.setItem(
              AUTH_STORAGE_KEY,
              JSON.stringify(sessionPayload),
            );
          }
        } catch {}

        return { success: true };
      } else {
        throw new Error(response.message || "Authentication failed.");
      }
    } catch (err) {
      setIsLoading(false);
      const errMsg =
        err.message ||
        "Invalid credentials. Please verify your email and password.";
      setError(errMsg);
      return { success: false, error: errMsg };
    }
  };

  const updateProfile = async (name, email) => {
    const res = await authApi.updateProfile(name, email);
    if (res?.success && res?.user) {
      setUser((prev) => ({
        ...prev,
        ...res.user,
      }));
    }
    return res;
  };

  const changePassword = async (currentPassword, newPassword) => {
    setIsLoading(true);
    try {
      const res = await authApi.changePassword(currentPassword, newPassword);
      setIsLoading(false);
      return res;
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    setError("");
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {}
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        isInitializing,
        error,
        setError,
        login,
        logout,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// eslint-disable-next-line react-refresh/only-export-components
export function ProtectedRoute({ children }) {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing && !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-400 text-sm">
        Restoring session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/secret-login" state={{ from: location }} replace />;
  }

  return children;
}
