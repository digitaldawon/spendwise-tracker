import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import useFinance from "../../hooks/useFinance";
import OpeningBalance from "../../components/finance/OpeningBalance";
import { LoadingFinance, panel, secondary } from "../../components/finance/FinanceUI";

import {
  ShieldCheck,
  Link2,
  CheckCircle2,
  Lock,
  UserRound,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";
import GoogleSignInButton from "../../components/ui/GoogleSignInButton";

export default function Settings() {
  const { user, linkGoogleAccount, logoutAll } = useAuth();
  const navigate = useNavigate();
  const finance = useFinance();
  const [loggingOut, setLoggingOut] = useState(false);
  async function endSessions() {
    if (!window.confirm("Sign out of every device, including this one?")) return;
    setLoggingOut(true);
    try { await logoutAll(); navigate("/login", { replace: true }); } catch (error) { toast.error(error.response?.data?.message || "Unable to sign out"); } finally { setLoggingOut(false); }
  }

  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLinkGoogle = async (credential) => {
    try {
      return await linkGoogleAccount({
        credential,
        password,
      });
    } finally {
      setPassword("");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}

      <div>
        <h1 className="text-2xl font-bold text-ink-900 sm:text-3xl">
          Settings
        </h1>

        <p className="mt-2 text-sm text-ink-500">
          Manage your account and security preferences.
        </p>
      </div>

      {/* Profile */}

      <section className="rounded-2xl border border-ink-200 bg-surface p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
            <UserRound size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-ink-900">
              Your Profile
            </h2>

            <p className="text-sm text-ink-500">
              Personal account information
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-sm text-ink-500">
              Full name
            </p>

            <p className="rounded-xl bg-ink-50 p-3 font-medium text-ink-900">
              {user?.name}
            </p>
          </div>

          <div>
            <p className="mb-2 text-sm text-ink-500">
              Email address
            </p>

            <p className="break-all rounded-xl bg-ink-50 p-3 font-medium text-ink-900">
              {user?.email}
            </p>
          </div>
        </div>
      </section>

      {/* Connected accounts */}

      <section className="rounded-2xl border border-ink-200 bg-surface p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
            <ShieldCheck size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-ink-900">
              Connected Accounts
            </h2>

            <p className="text-sm text-ink-500">
              Manage your sign-in methods.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-ink-200 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-ink-50 p-3 text-ink-600">
                <Link2 size={22} />
              </div>

              <div>
                <h3 className="font-semibold">
                  Google Account
                </h3>

                <p className="text-sm text-ink-500">
                  Sign in securely with Google.
                </p>
              </div>
            </div>

            {user?.hasGoogleAccount ? (
              <span className="flex items-center gap-2 rounded-full bg-income-50 px-3 py-1.5 text-xs font-semibold text-income-700">
                <CheckCircle2 size={15} />
                Connected
              </span>
            ) : (
              <span className="rounded-full bg-ink-100 px-3 py-1.5 text-xs font-semibold text-ink-600">
                Not Connected
              </span>
            )}
          </div>

          {!user?.hasGoogleAccount && (
            <div className="mt-6 max-w-md space-y-4 border-t border-ink-100 pt-5">
              <p className="text-sm text-ink-500">
                Confirm your current password to connect
                your Google account.
              </p>

              <div>
                <label
                  htmlFor="current-password"
                  className="mb-2 block text-sm font-medium text-ink-700"
                >
                  Current password
                </label>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-3 top-1/2 -tranink-y-1/2 text-ink-400"
                  />

                  <input
                    id="current-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    disabled={submitting}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-ink-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <GoogleSignInButton
                disabled={submitting || !password}
                onBusyChange={setSubmitting}
                onCredential={handleLinkGoogle}
               
              />
            </div>
          )}
        </div>
      </section>
      <section className={panel}>
        <h2 className="font-bold text-ink-800">Finance preferences</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><p className="text-sm text-ink-500">Currency</p><p className="mt-1 font-semibold">INR (₹)</p></div>
          <div><p className="text-sm text-ink-500">Calendar timezone</p><p className="mt-1 font-semibold">Asia/Kolkata</p></div>
        </div>
        <div className="mt-5">{finance.loading || finance.error || !finance.data ? <LoadingFinance error={finance.error} onRetry={finance.refresh}/> : <OpeningBalance key={JSON.stringify(finance.data.openingBalance)} value={finance.data.openingBalance} onSaved={finance.refresh}/>}</div>
      </section>
      <section className={panel}>
        <h2 className="font-bold text-ink-800">Sessions</h2>
        <p className="mt-2 text-sm text-ink-500">Revoke all active sessions if you need to secure your account.</p>
        <button disabled={loggingOut} onClick={endSessions} className={secondary + " mt-4 !text-brand-700"}>{loggingOut?"Signing out…":"Sign out on all devices"}</button>
      </section>
    </div>
  );
}