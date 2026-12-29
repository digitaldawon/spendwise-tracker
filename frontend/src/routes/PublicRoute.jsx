
import {
  Navigate,
  Outlet,
} from "react-router-dom";

import useAuth from "../hooks/useAuth";
import LoadingScreen from "../components/ui/LoadingScreen";

export default function PublicRoute() {
  const {
    loading,
    isAuthenticated,
  } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (isAuthenticated) {
    return (
      <Navigate to="/dashboard" replace />
    );
  }

  return <Outlet />;
}
