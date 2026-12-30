import { useState } from "react";
import { Mail, Clock, FileText } from "lucide-react";
import toast from "react-hot-toast";

import useAuth from "../../hooks/useAuth";

export default function DailyReportPreference() {

  const { user, updateReportPreference } = useAuth();

  const [saving, setSaving] = useState(false);

  const enabled = Boolean(
    user?.emailNotifications?.dailySummary
  );

  async function toggleReport() {
    setSaving(true);

    try {
      const data = await updateReportPreference(!enabled);

      toast.success(data.message);

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to update report preference"
      );

    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="finance-panel">

      <div className="flex items-start gap-3">

        <div className="shrink-0 rounded-2xl bg-brand-50 p-3 text-brand-700">
          <Mail size={24} />
        </div>

        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-ink-900">
            Daily email reports
          </h2>

          <p className="mt-1 text-sm text-ink-500">
            Receive your daily financial report as a PDF.
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-label="Daily PDF emails"
          aria-checked={enabled}
          disabled={
            saving ||
            (!user?.isEmailVerified && !enabled)
          }
          onClick={toggleReport}
          className={`relative h-7 w-13 shrink-0 rounded-full transition ${
            enabled
              ? "bg-brand-700"
              : "bg-ink-300"
          } disabled:opacity-50`}
        >
          <span
            className={`absolute left-1 top-1 size-5 rounded-full bg-white transition-transform ${
              enabled ? "translate-x-6" : "translate-x-0"
            }`}
          />
        </button>

      </div>

      <div className="mt-5 space-y-4 rounded-2xl bg-canvas p-4">

        <div className="flex items-center gap-3">
          <Clock size={20} className="text-brand-700" />

          <div>
            <p className="text-xs text-ink-500">
              Scheduled report time
            </p>

            <p className="font-semibold">
              11:55 PM IST
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Mail size={20} className="shrink-0 text-brand-700" />

          <div className="min-w-0">
            <p className="text-xs text-ink-500">
              Recipient email
            </p>

            <p className="break-all text-sm font-semibold">
              {user?.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <FileText size={20} className="text-brand-700" />

          <p className="text-sm text-ink-600">
            Reports are skipped when there are no transactions.
          </p>
        </div>

      </div>

      {!user?.isEmailVerified && (
        <p className="mt-4 rounded-xl bg-gold-50 p-3 text-sm text-gold-700">
          Verify your email before enabling daily PDF reports.
        </p>
      )}

    </section>
  );
}