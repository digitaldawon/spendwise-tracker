import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
  UserRound,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Link2,
  Volume2,
  VolumeX,
  LogOut,
  Wallet,
  Mail,
  Globe,
  Pencil,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";
import useFinance from "../../hooks/useFinance";
import useSubmission from "../../hooks/useSubmission";

import { authService } from "../../services/auth.service";

import GoogleSignInButton from "../../components/ui/GoogleSignInButton";
import SubmissionOverlay from "../../components/ui/SubmissionOverlay";
import OpeningBalance from "../../components/finance/OpeningBalance";
import { LoadingFinance } from "../../components/finance/FinanceUI";


import DailyReportPreference from "../../components/finance/DailyReportPreference";

import {
  isTransactionSoundEnabled,
  setTransactionSoundEnabled,
} from "../../utils/transactionSound";

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="shrink-0 rounded-2xl bg-brand-50 p-3 text-brand-700">
        <Icon size={22} />
      </div>

      <div className="min-w-0">
        <h2 className="font-bold text-ink-900">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-sm text-ink-500">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

export default function Settings() {
  const {
    user,
    updateProfile,
    linkGoogleAccount,
    logoutAll,
  } = useAuth();

  const navigate = useNavigate();
  const finance = useFinance();

  const { feedback, submitting, submit } =
    useSubmission();

  const [draftName, setDraftName] = useState(null);
  const [password, setPassword] = useState("");
  const [googleBusy, setGoogleBusy] = useState(false);

  const [soundEnabled, setSoundEnabled] = useState(
    () => isTransactionSoundEnabled()
  );

  const [resetting, setResetting] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const name = draftName ?? user?.name ?? "";

  const initials = (user?.name || "User")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  function saveProfile(e) {
    e.preventDefault();

    const updatedName = name.trim();

    if (updatedName.length < 2) {
      toast.error("Please enter a valid name.");
      return;
    }

    submit(
      () => updateProfile({ name: updatedName }),
      () => setDraftName(null),
      "Updating your profile..."
    );
  }

  function toggleSound() {
    try {
      const next = !soundEnabled;

      setTransactionSoundEnabled(next);
      setSoundEnabled(next);

      toast.success(
        next
          ? "Transaction sound enabled"
          : "Transaction sound disabled"
      );
    } catch {
      toast.error("Unable to update sound preference");
    }
  }

  async function handleLinkGoogle(credential) {
    try {
      return await linkGoogleAccount({
        credential,
        password,
      });
    } finally {
      setPassword("");
      setGoogleBusy(false);
    }
  }

  async function sendPasswordReset() {
    setResetting(true);

    try {
      const response = await authService.forgotPassword(
        user.email
      );

      toast.success(response.message);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to send password reset email."
      );
    } finally {
      setResetting(false);
    }
  }

  async function endSessions() {
    setLoggingOut(true);

    try {
      await logoutAll();
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to sign out."
      );
    } finally {
      setLoggingOut(false);
      setConfirmLogout(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
          Settings
        </h1>

        <p className="mt-1 text-sm text-ink-500">
          Manage your account, preferences and security.
        </p>
      </div>

      {/* Profile banner */}

      <section className="brand-hero overflow-hidden rounded-3xl p-5 sm:p-8">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">

          <div className="flex size-20 shrink-0 items-center justify-center rounded-full border-2 border-white/30 bg-white/15 text-3xl font-bold text-white">
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-on-brand-soft">
              Personal account
            </p>

            <h2 className="mt-1 break-words text-2xl font-bold sm:text-3xl">
              {user?.name}
            </h2>

            <p className="mt-1 break-all text-sm text-on-brand-soft">
              {user?.email}
            </p>

            <DailyReportPreference />

            {user?.isEmailVerified && (
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium">
                <CheckCircle2 size={14} />
                Verified email
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Profile editing */}

      <section className="finance-panel">
        <SectionHeading
          icon={UserRound}
          title="Personal information"
          description="Update your SpendWise display name."
        />

        <form onSubmit={saveProfile} className="space-y-5">

          <div className="grid gap-4 sm:grid-cols-2">

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink-700">
                Full name
              </span>

              <div className="relative">
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  value={name}
                  disabled={submitting}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="field-input !pr-11"
                />

                <Pencil
                  size={17}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-400"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink-700">
                Email address
              </span>

              <input
                type="email"
                readOnly
                value={user?.email || ""}
                className="field-input !bg-canvas !text-ink-500"
              />
            </label>

          </div>

          <button
            type="submit"
            disabled={
              submitting ||
              name.trim().length < 2 ||
              name.trim() === user?.name
            }
            className="btn-primary w-full sm:w-auto"
          >
            Save profile
          </button>

        </form>
      </section>

      {/* Preferences */}

      <section className="finance-panel">

        <SectionHeading
          icon={Wallet}
          title="Finance preferences"
          description="Manage your personal finance settings."
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          <div className="flex items-center gap-3 rounded-2xl bg-canvas p-4">
            <span className="rounded-xl bg-surface p-3 text-xl font-bold text-brand-700">
              ₹
            </span>

            <div>
              <p className="text-xs text-ink-500">Currency</p>
              <p className="font-semibold">Indian Rupee (INR)</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-canvas p-4">
            <span className="rounded-xl bg-surface p-3 text-brand-700">
              <Globe size={22} />
            </span>

            <div>
              <p className="text-xs text-ink-500">Time zone</p>
              <p className="font-semibold">India (IST)</p>
            </div>
          </div>

        </div>

        <div className="mt-5">
          {finance.loading || finance.error || !finance.data ? (
            <LoadingFinance
              error={finance.error}
              onRetry={finance.refresh}
            />
          ) : (
            <OpeningBalance
              key={JSON.stringify(finance.data.openingBalance)}
              value={finance.data.openingBalance}
              onSaved={finance.refresh}
            />
          )}
        </div>

      </section>

      {/* Sound settings */}

      <section className="finance-panel">

        <SectionHeading
          icon={soundEnabled ? Volume2 : VolumeX}
          title="Transaction sound"
          description="Personalise transaction feedback on this device."
        />

        <div className="flex items-center justify-between gap-4 rounded-2xl bg-canvas p-4">

          <div>
            <p className="font-semibold text-ink-800">
              Success sound
            </p>

            <p className="mt-1 text-xs text-ink-500">
              Play a coin sound after a successful transaction.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-label="Transaction success sound"
            aria-checked={soundEnabled}
            onClick={toggleSound}
            className={`relative h-7 w-13 shrink-0 rounded-full transition-colors ${
              soundEnabled
                ? "bg-brand-700"
                : "bg-ink-300"
            }`}
          >
            <span
              className={`absolute left-1 top-1 size-5 rounded-full bg-white shadow-sm transition-transform ${
                soundEnabled
                  ? "translate-x-6"
                  : "translate-x-0"
              }`}
            />
          </button>

        </div>
      </section>

      {/* Google connection */}

      <section className="finance-panel">

        <SectionHeading
          icon={ShieldCheck}
          title="Connected accounts"
          description="Manage your secure sign-in methods."
        />

        <div className="rounded-2xl border border-line p-4 sm:p-5">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
                <Link2 size={21} />
              </div>

              <div>
                <h3 className="font-semibold">Google account</h3>
                <p className="text-xs text-ink-500">
                  Sign in with Google
                </p>
              </div>
            </div>

            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              user?.hasGoogleAccount
                ? "bg-income-50 text-income-700"
                : "bg-ink-100 text-ink-600"
            }`}>
              {user?.hasGoogleAccount
                ? "Connected"
                : "Not connected"}
            </span>

          </div>

          {!user?.hasGoogleAccount && (
            <div className="mt-5 space-y-4 border-t border-line pt-5">

              <p className="text-sm text-ink-500">
                Enter your current password to connect your Google account.
              </p>

              <div className="relative">
                <Lock
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
                />

                <input
                  type="password"
                  autoComplete="current-password"
                  placeholder="Current password"
                  aria-label="Current password"
                  value={password}
                  disabled={googleBusy}
                  onChange={(e) => setPassword(e.target.value)}
                  className="field-input !pl-10"
                />
              </div>

              <GoogleSignInButton
                disabled={googleBusy || !password}
                onBusyChange={setGoogleBusy}
                onCredential={handleLinkGoogle}
              />

            </div>
          )}

        </div>
      </section>

      {/* Password recovery */}

      <section className="finance-panel">

        <SectionHeading
          icon={Lock}
          title="Password and security"
          description="Manage your SpendWise password."
        />

        <div className="rounded-2xl bg-canvas p-4">

          <p className="font-semibold">Reset password</p>

          <p className="mt-2 text-sm text-ink-500">
            Request a secure reset link if you have a
            SpendWise password. Google-only accounts
            must manage their password through Google.
          </p>

          <button
            onClick={sendPasswordReset}
            disabled={resetting}
            className="btn-secondary mt-4 w-full sm:w-auto"
          >
            <Mail size={17} />
            {resetting ? "Sending..." : "Send reset link"}
          </button>

        </div>
      </section>

      {/* Session management */}

      <section className="finance-panel">

        <SectionHeading
          icon={LogOut}
          title="Session management"
          description="Secure your account across all devices."
        />

        {!confirmLogout ? (
          <button
            onClick={() => setConfirmLogout(true)}
            className="w-full rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm font-semibold text-danger-700 sm:w-auto"
          >
            Sign out on all devices
          </button>
        ) : (
          <div className="rounded-2xl border border-danger-200 bg-danger-50 p-4">

            <p className="font-semibold text-danger-700">
              Confirm sign out
            </p>

            <p className="mt-2 text-sm text-ink-600">
              You will be signed out from every device,
              including this one.
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                disabled={loggingOut}
                onClick={() => setConfirmLogout(false)}
                className="btn-secondary"
              >
                Cancel
              </button>

              <button
                disabled={loggingOut}
                onClick={endSessions}
                className="rounded-xl bg-danger-600 px-4 py-2.5 text-sm font-semibold text-white"
              >
                {loggingOut ? "Signing out..." : "Confirm"}
              </button>
            </div>

          </div>
        )}

      </section>

      <SubmissionOverlay feedback={feedback} />

    </div>
  );
}