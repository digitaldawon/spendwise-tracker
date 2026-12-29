import { useState } from "react";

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
  const { user, linkGoogleAccount } = useAuth();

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
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Settings
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your account and security preferences.
        </p>
      </div>

      {/* Profile */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <UserRound size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Your Profile
            </h2>

            <p className="text-sm text-slate-500">
              Personal account information
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-sm text-slate-500">
              Full name
            </p>

            <p className="rounded-xl bg-slate-50 p-3 font-medium text-slate-900">
              {user?.name}
            </p>
          </div>

          <div>
            <p className="mb-2 text-sm text-slate-500">
              Email address
            </p>

            <p className="break-all rounded-xl bg-slate-50 p-3 font-medium text-slate-900">
              {user?.email}
            </p>
          </div>
        </div>
      </section>

      {/* Connected accounts */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <ShieldCheck size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Connected Accounts
            </h2>

            <p className="text-sm text-slate-500">
              Manage your sign-in methods.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-slate-50 p-3 text-slate-600">
                <Link2 size={22} />
              </div>

              <div>
                <h3 className="font-semibold">
                  Google Account
                </h3>

                <p className="text-sm text-slate-500">
                  Sign in securely with Google.
                </p>
              </div>
            </div>

            {user?.hasGoogleAccount ? (
              <span className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 size={15} />
                Connected
              </span>
            ) : (
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                Not Connected
              </span>
            )}
          </div>

          {!user?.hasGoogleAccount && (
            <div className="mt-6 max-w-md space-y-4 border-t border-slate-100 pt-5">
              <p className="text-sm text-slate-500">
                Confirm your current password to connect
                your Google account.
              </p>

              <div>
                <label
                  htmlFor="current-password"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Current password
                </label>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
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
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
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
    </div>
  );
}