import { lazy, Suspense } from "react";
import LoadingScreen from "../components/ui/LoadingScreen";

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
const Dashboard = lazy(() => import("../components/dashboard/Dashboard"));
const Transactions = lazy(() => import("../pages/dashboard/Transactions"));
const Analytics = lazy(() => import("../pages/dashboard/Analytics"));
const DailyItems = lazy(
  () => import("../pages/dashboard/DailyItems")
);
const Debts = lazy(() => import("../pages/dashboard/Debts"));
const Budgets = lazy(() => import("../pages/dashboard/Budgets"));
const Categories = lazy(() => import("../pages/dashboard/Categories"));
const Settings = lazy(() => import("../pages/dashboard/Settings"));

import ResetPassword from "../pages/auth/ResetPassword";

export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingScreen />}>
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
  path="/daily-items"
  element={<DailyItems />}
/>

<Route
  path="/daily-items/:storeId"
  element={<DailyItems />}
/>

          <Route
            path="/analytics"
            element={<Analytics />}
          />

          <Route path="/debts" element={<Debts />} />
          <Route path="/debts/:debtId" element={<Debts />} />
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
    </Suspense>
  );
}
