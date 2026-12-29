import { useState } from "react";

import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  Lock,
  ShieldCheck,
  LoaderCircle,
  ArrowLeft,
} from "lucide-react";

import toast from "react-hot-toast";

import InputField from "../../components/ui/InputField";
import { authService } from "../../services/auth.service";
import useAuth from "../../hooks/useAuth";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();

  const { checkAuth } = useAuth();

  // Read the token from the URL fragment.
  const token = new URLSearchParams(
    location.hash.slice(1)
  ).get("token");

  const isValidToken =
    typeof token === "string" &&
    /^[a-f0-9]{64}$/.test(token);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};

    if (password.length < 8) {
      newErrors.password =
        "Password must contain at least 8 characters";
    } else if (
      new TextEncoder().encode(password).length > 72
    ) {
      newErrors.password = "Password is too long";
    }

    if (
      !confirmPassword ||
      password !== confirmPassword
    ) {
      newErrors.confirmPassword =
        "Passwords do not match";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      submitting ||
      !isValidToken ||
      !validate()
    ) {
      return;
    }

    setSubmitting(true);

    try {
      const data = await authService.resetPassword({
        token,
        password,
      });

      setPassword("");
      setConfirmPassword("");

      // Synchronize auth state after session invalidation.
      await checkAuth();

      toast.success(data.message);

      navigate("/login", {
        replace: true,
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to reset password"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!isValidToken) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          Invalid Reset Link
        </h1>

        <p className="mt-3 text-sm text-slate-500">
          Please request a new password reset link.
        </p>

        <Link
          to="/forgot-password"
          className="mt-6 inline-block rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white"
        >
          Request New Link
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
        <ShieldCheck size={28} />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        Reset Password
      </h1>

      <p className="mb-8 mt-3 text-sm text-slate-500">
        Create a new password for your SpendWise account.
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5"
      >
        <InputField
          label="New password"
          icon={Lock}
          type="password"
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
          value={password}
          disabled={submitting}
          error={errors.password}
          onChange={(e) => {
            setPassword(e.target.value);

            setErrors((prev) => ({
              ...prev,
              password: "",
            }));
          }}
        />

        <InputField
          label="Confirm password"
          icon={Lock}
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          disabled={submitting}
          error={errors.confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);

            setErrors((prev) => ({
              ...prev,
              confirmPassword: "",
            }));
          }}
        />

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
        >
          {submitting ? (
            <>
              <LoaderCircle
                size={20}
                className="animate-spin"
              />

              Updating Password...
            </>
          ) : (
            "Reset Password"
          )}
        </button>
      </form>

      <Link
        to="/forgot-password"
        className="mt-6 block text-center text-sm text-emerald-600 hover:underline"
      >
        Request a new reset link
      </Link>

      <Link
        to="/login"
        className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-slate-600 hover:text-emerald-600"
      >
        <ArrowLeft size={17} />

        Back to login
      </Link>
    </div>
  );
}