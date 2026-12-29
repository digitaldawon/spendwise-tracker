
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Route guards
import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";

// Layouts
import DashboardLayout from "../components/layout/DashboardLayout";
import AuthLayout from "../components/layout/AuthLayout";

// Authentication pages
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";

// Dashboard pages
import Dashboard from "../components/dashboard/Dashboard";
import Transactions from "../pages/dashboard/Transactions";
import Analytics from "../pages/dashboard/Analytics";
import Budgets from "../pages/dashboard/Budgets";
import Categories from "../pages/dashboard/Categories";
import Settings from "../pages/dashboard/Settings";

import ResetPassword from "../pages/auth/ResetPassword";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Default route */}

      <Route
        path="/"
        element={<Navigate to="/dashboard" replace />}
      />

      {/* Public authentication routes */}

      <Route element={<PublicRoute />}>
        <Route element={<AuthLayout />}>
          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />
        </Route>
      </Route>

    <Route element={<AuthLayout />}>
  <Route
    path="/reset-password"
    element={<ResetPassword />}
  />
</Route>

      {/* Protected dashboard routes */}

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/transactions"
            element={<Transactions />}
          />

          <Route
            path="/analytics"
            element={<Analytics />}
          />

          <Route
            path="/budgets"
            element={<Budgets />}
          />

          <Route
            path="/categories"
            element={<Categories />}
          />

          <Route
            path="/settings"
            element={<Settings />}
          />
        </Route>
      </Route>

      {/* Fallback route */}

      <Route
        path="*"
        element={<Navigate to="/dashboard" replace />}
      />
    </Routes>
  );
}
