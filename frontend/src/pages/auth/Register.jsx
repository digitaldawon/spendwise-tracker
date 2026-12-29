
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Lock,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";
import InputField from "../../components/ui/InputField";
import useAuth from "../../hooks/useAuth"

import GoogleSignInButton from "../../components/ui/GoogleSignInButton";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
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

    if (formData.name.trim().length < 2) {
      newErrors.name = "Enter your full name";
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email.trim()
      )
    ) {
      newErrors.email = "Enter a valid email address";
    }

    if (formData.password.length < 8) {
      newErrors.password =
        "Password must contain at least 8 characters";
    } else if (
      new TextEncoder().encode(formData.password).length > 72
    ) {
      newErrors.password = "Password is too long";
    }

    if (
      !formData.confirmPassword ||
      formData.password !== formData.confirmPassword
    ) {
      newErrors.confirmPassword =
        "Passwords do not match";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting || !validate()) return;

    setSubmitting(true);

    try {
      const data = await register({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      toast.success(
        data.message || "Account created successfully"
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
          "Unable to create account. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Create your account
        </h1>

        <p className="mt-3 text-sm text-slate-500">
          Start your journey towards smarter spending.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5"
      >
        <InputField
          label="Full name"
          icon={UserRound}
          name="name"
          placeholder="Enter your full name"
          autoComplete="name"
          value={formData.name}
          onChange={handleChange}
          error={errors.name}
          disabled={submitting}
        />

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
          placeholder="Minimum 8 characters"
          autoComplete="new-password"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          disabled={submitting}
        />

        <InputField
          label="Confirm password"
          icon={Lock}
          type="password"
          name="confirmPassword"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={formData.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          disabled={submitting}
        />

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
              Creating Account...
            </>
          ) : (
            <>
              Create Account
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
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-emerald-600 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
