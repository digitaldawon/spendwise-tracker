
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Mail,
  Lock,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";
import InputField from "../../components/ui/InputField";
import useAuth from "../../hooks/useAuth";

import GoogleSignInButton from "../../components/ui/GoogleSignInButton";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email.trim()
      )
    ) {
      newErrors.email = "Enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting || !validate()) return;

    setSubmitting(true);

    try {
      const data = await login({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      toast.success(
        data.message || "Login successful"
      );

      navigate("/dashboard", { replace: true });
    } catch (error) {
      const response = error.response?.data;

      if (Array.isArray(response?.errors)) {
        const fieldErrors = {};

        response.errors.forEach((item) => {
          if (item.field) {
            fieldErrors[item.field] = item.message;
          }
        });

        setErrors(fieldErrors);
      }

      toast.error(
        response?.message ||
          "Unable to sign in. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-9">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Welcome back!
        </h1>

        <p className="mt-3 text-sm text-slate-500">
          Sign in to manage your personal finances.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5"
      >
        <InputField
          label="Email address"
          icon={Mail}
          type="email"
          name="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          disabled={submitting}
        />

        <InputField
          label="Password"
          icon={Lock}
          type="password"
          name="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          disabled={submitting}
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <LoaderCircle
                size={19}
                className="animate-spin"
              />
              Signing In...
            </>
          ) : (
            <>
              Sign In
              <ArrowRight size={19} />
            </>
          )}
        </button>
      </form>


      <GoogleSignInButton
  disabled={submitting}
  onBusyChange={setSubmitting}
/>

      <p className="mt-8 text-center text-sm text-slate-500">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="font-semibold text-emerald-600 hover:underline"
        >
          Create account
        </Link>
      </p>
    </div>
  );
}
