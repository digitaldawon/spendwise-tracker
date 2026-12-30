import { useEffect, useRef, useState } from "react";
import { X, ArrowDownLeft, ArrowUpRight } from "lucide-react";

import {
  formatCurrency,
  getLocalDate,
} from "../../utils/formatters";

const dateValue = (value) =>
  value ? getLocalDate(value) : "";

function Field({ label, children }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-ink-700">
        {label}
      </span>
      {children}
    </label>
  );
}

export default function DebtForms({
  action,
  submitting,
  onClose,
  onSubmit,
}) {
  const dialogRef = useRef(null);

  const { kind, loan, payment } = action;

  const loanForm = kind === "create" || kind === "edit";
  const paymentForm = kind === "payment" || kind === "editPayment";

  const [form, setForm] = useState({
    name: loan?.name || "",
    person: loan?.person || "",
    direction: loan?.direction || "borrowed",
    amount: loanForm
      ? loan?.amount ?? ""
      : payment?.amount ?? "",
    date: dateValue(
      loanForm ? loan?.date : payment?.date
    ) || getLocalDate(),
    dueDate: dateValue(loan?.dueDate),
    notes: loanForm
      ? loan?.notes || ""
      : payment?.notes || "",
  });

  const update = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();

    return () => dialog.close();
  }, []);

  const titles = {
    create: "Add new debt",
    edit: "Edit debt",
    payment: loan?.direction === "lent"
      ? "Record received payment"
      : "Record repayment",
    editPayment: "Edit payment",
    settle: "Complete settlement",
    delete: "Delete debt",
    deletePayment: "Delete payment",
  };

  function handleSubmit(e) {
    e.preventDefault();

    if (loanForm) {
      onSubmit({
        name: form.name.trim(),
        person: form.person.trim(),
        direction: form.direction,
        amount: Number(form.amount),
        date: form.date,
        dueDate: form.dueDate || null,
        notes: form.notes.trim(),
      });

    } else if (paymentForm) {
      onSubmit({
        amount: Number(form.amount),
        date: form.date,
        notes: form.notes.trim(),
      });

    } else if (kind === "settle") {
      onSubmit({
        amount: loan.remaining,
        date: getLocalDate(),
        confirm: true,
      });

    } else {
      onSubmit();
    }
  }

  const destructive =
    kind === "delete" || kind === "deletePayment";

  return (
    <dialog
      ref={dialogRef}
      aria-label={titles[kind]}
      onCancel={(e) => {
        e.preventDefault();
        if (!submitting) onClose();
      }}
      className="fixed inset-0 m-auto h-dvh w-full max-h-none max-w-none overflow-hidden border-0 bg-surface p-0 backdrop:bg-brand-950/50 sm:h-auto sm:max-h-[90dvh] sm:max-w-lg sm:rounded-3xl"
    >
      <form
        onSubmit={handleSubmit}
        className="flex h-full min-h-0 flex-col sm:max-h-[90dvh]"
      >
        <header className="flex shrink-0 items-center justify-between border-b border-line px-5 py-5">
          <h2 className="text-xl font-bold text-ink-900">
            {titles[kind]}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
            className="rounded-xl bg-ink-50 p-2 text-ink-600"
          >
            <X size={20} />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">

          {loanForm && (
            <>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["borrowed", "I borrowed", ArrowDownLeft],
                  ["lent", "I lent", ArrowUpRight],
                ].map(([value, label, Icon]) => (
                  <button
                    type="button"
                    key={value}
                    disabled={kind === "edit" && loan.paid > 0}
                    onClick={() => update("direction", value)}
                    className={`flex flex-col items-center gap-2 rounded-2xl border p-4 font-semibold transition ${
                      form.direction === value
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-line text-ink-500"
                    }`}
                  >
                    <Icon size={24} />
                    {label}
                  </button>
                ))}
              </div>

              <Field label="Loan name">
                <input
                  required
                  maxLength={100}
                  className="field-input"
                  placeholder="Personal loan"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                />
              </Field>

              <Field label="Person or lender">
                <input
                  className="field-input"
                  placeholder="Name"
                  value={form.person}
                  onChange={(e) => update("person", e.target.value)}
                />
              </Field>
            </>
          )}

          {(loanForm || paymentForm) && (
            <>
              {paymentForm && (
                <div className="brand-hero rounded-2xl p-5">
                  <p className="text-sm text-on-brand-soft">
                    Outstanding amount
                  </p>
                  <p className="mt-2 text-3xl font-bold">
                    {formatCurrency(loan.remaining)}
                  </p>
                </div>
              )}

              <Field label={loanForm ? "Total amount" : "Payment amount"}>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-semibold text-brand-700">
                    ₹
                  </span>

                  <input
                    required
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min={loanForm ? Math.max(0.01, loan?.paid || 0) : 0.01}
                    max={
                      paymentForm
                        ? Number(
                            (
                              Number(loan.remaining) +
                              Number(payment?.amount || 0)
                            ).toFixed(2)
                          )
                        : undefined
                    }
                    className="field-input !py-4 !pl-10 !text-2xl !font-bold"
                    placeholder="0.00"
                    value={form.amount}
                    onChange={(e) => update("amount", e.target.value)}
                  />
                </div>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Date">
                  <input
                    required
                    type="date"
                    className="field-input"
                    value={form.date}
                    onChange={(e) => update("date", e.target.value)}
                  />
                </Field>

                {loanForm && (
                  <Field label="Due date (optional)">
                    <input
                      type="date"
                      className="field-input"
                      min={form.date}
                      value={form.dueDate}
                      onChange={(e) => update("dueDate", e.target.value)}
                    />
                  </Field>
                )}
              </div>

              <Field label="Notes">
                <textarea
                  rows={3}
                  className="field-input resize-none"
                  placeholder="Additional details..."
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                />
              </Field>
            </>
          )}

          {kind === "settle" && (
            <div className="rounded-2xl bg-income-50 p-5">
              <p className="text-sm text-income-700">
                Remaining amount to settle
              </p>
              <p className="my-3 text-3xl font-bold text-income-700">
                {formatCurrency(loan.remaining)}
              </p>
              <p className="text-sm text-ink-600">
                Confirm that the remaining amount has been
                paid or received in full.
              </p>
            </div>
          )}

          {destructive && (
            <div className="rounded-2xl bg-danger-50 p-5">
              <p className="font-semibold text-danger-700">
                Are you sure?
              </p>

              <p className="mt-2 text-sm text-ink-600">
                {kind === "delete"
                  ? "This debt and its payment history will be permanently deleted."
                  : "This payment will be removed and the outstanding balance will be recalculated."}
              </p>
            </div>
          )}
        </div>

        <footer className="flex shrink-0 gap-3 border-t border-line bg-surface p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting}
            className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold text-white ${
              destructive
                ? "bg-danger-600"
                : "bg-brand-700"
            } disabled:opacity-50`}
          >
            {destructive
              ? "Confirm delete"
              : kind === "settle"
                ? "Confirm settlement"
                : "Save"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}