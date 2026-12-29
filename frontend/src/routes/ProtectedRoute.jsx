
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { RefreshCw } from "lucide-react";
import useAuth from "../hooks/useAuth";
import LoadingScreen from "../components/ui/LoadingScreen";

export default function ProtectedRoute() {
  const location = useLocation();

  const {
    loading,
    isAuthenticated,
    authError,
    checkAuth,
  } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (authError) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-slate-50 px-6 text-center">
        <h2 className="text-xl font-bold text-slate-900">
          Connection Error
        </h2>

        <p className="mt-3 text-sm text-slate-500">
          {authError}
        </p>

        <button
          type="button"
          onClick={checkAuth}
          className="mt-6 flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <RefreshCw size={18} />
          Try Again
        </button>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  return <Outlet />;
}
