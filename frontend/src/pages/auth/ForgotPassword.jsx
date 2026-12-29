import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Mail,
  ArrowLeft,
  KeyRound,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import toast from "react-hot-toast";
import InputField from "../../components/ui/InputField";
import { authService } from "../../services/auth.service";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address");
      return;
    }

    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const data = await authService.forgotPassword(
        email.trim().toLowerCase()
      );

      setMessage(data.message);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "Unable to send reset link."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
        <KeyRound size={28} />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        Forgot password?
      </h1>

      <p className="mb-8 mt-3 text-sm leading-relaxed text-slate-500">
        Enter your registered email address to receive
        a password reset link.
      </p>

      {message && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={20} className="shrink-0" />

          <p>{message}</p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5"
      >
        <InputField
          label="Email address"
          icon={Mail}
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          disabled={submitting}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
            setMessage("");
          }}
          error={error}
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

              Sending...
            </>
          ) : (
            "Send Reset Link"
          )}
        </button>
      </form>

      <Link
        to="/login"
        className="mt-8 flex items-center justify-center gap-2 text-sm font-medium text-slate-600 hover:text-emerald-600"
      >
        <ArrowLeft size={17} />

        Back to login
      </Link>
    </div>
  );
}