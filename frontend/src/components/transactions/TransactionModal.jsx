import { useEffect, useRef, useState } from "react";
import {
  X,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  CalendarDays,
  Wallet,
} from "lucide-react";

import { transactionService } from "../../services/transaction.service";
import {
  getLocalDate,
  formatPaymentMethod,
  formatCurrency,
} from "../../utils/formatters";

import useSubmission from "../../hooks/useSubmission";
import SubmissionOverlay from "../ui/SubmissionOverlay";

import {
  prepareTransactionSound,
  playTransactionSound,
} from "../../utils/transactionSound";

const inputClass = "field-input min-h-12 text-base sm:text-sm";

function Field({ label, id, error, children }) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-ink-700"
      >
        {label}
      </label>

      {children}

      {error && (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-xs text-danger-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default function TransactionModal({
  transaction,
  options,
  onClose,
  onSuccess,
}) {
  const dialogRef = useRef(null);

  const [formData, setFormData] = useState(() => ({
    type: transaction?.type || "expense",
    title: transaction?.title || "",
    amount: transaction?.amount?.toString() || "",
    category: transaction?.category || "",
    paymentMethod:
      transaction?.paymentMethod ||
      (options?.paymentMethods?.includes("upi")
        ? "upi"
        : options?.paymentMethods?.[0] || ""),
    date: transaction
      ? getLocalDate(transaction.date)
      : getLocalDate(),
    notes: transaction?.notes || "",
  }));

  const [errors, setErrors] = useState({});

  const { feedback, submitting, submit } = useSubmission();

  const categories = options?.categories?.[formData.type] || [];
  const paymentMethods = options?.paymentMethods || [];

  const isExpense = formData.type === "expense";

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();

    return () => dialog?.close();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const changeType = (type) => {
    if (formData.type === type) return;

    setFormData((prev) => ({
      ...prev,
      type,
      category: "",
    }));

    setErrors({});
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.title.trim()) {
      nextErrors.title = "Enter a transaction title";
    }

    if (
      !/^\d+(\.\d{1,2})?$/.test(formData.amount) ||
      Number(formData.amount) <= 0 ||
      Number(formData.amount) > 1000000000
    ) {
      nextErrors.amount = "Enter a valid amount";
    }

    if (!categories.includes(formData.category)) {
      nextErrors.category = "Select a category";
    }

    if (!paymentMethods.includes(formData.paymentMethod)) {
      nextErrors.paymentMethod = "Select a payment method";
    }

    if (!formData.date) {
      nextErrors.date = "Select a date";
    }

    setErrors(nextErrors);

    const firstError = Object.keys(nextErrors)[0];

    if (firstError) {
      requestAnimationFrame(() => {
        dialogRef.current
          ?.querySelector(`[name="${firstError}"]`)
          ?.focus();
      });

      return false;
    }

    return true;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting || !validate()) return;

    prepareTransactionSound();

    await submit(
      async () => {
        const date =
          transaction &&
          getLocalDate(transaction.date) === formData.date
            ? transaction.date
            : new Date(
                `${formData.date}T12:00:00+05:30`
              ).toISOString();

        const payload = {
          ...formData,
          title: formData.title.trim(),
          amount: Number(formData.amount),
          date,
          notes: formData.notes.trim(),
        };

        const data = transaction
          ? await transactionService.update(
              transaction.id,
              payload
            )
          : await transactionService.create(payload);

        playTransactionSound();

        return {
          ...data,
          message: transaction
            ? "Transaction updated!"
            : "Transaction successful!",
        };
      },
      onSuccess,
      "Saving transaction..."
    );
  };

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-labelledby="transaction-modal-title"
        className="transaction-dialog"
        onCancel={(event) => {
          event.preventDefault();

          if (!submitting) onClose();
        }}
      >
        <form
          onSubmit={handleSubmit}
          noValidate
          className="transaction-form"
          aria-busy={submitting}
        >
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-6">
            <div>
              <h2
                id="transaction-modal-title"
                className="text-xl font-bold text-ink-900"
              >
                {transaction
                  ? "Edit Transaction"
                  : "Add Transaction"}
              </h2>

              <p className="mt-1 text-xs text-ink-500">
                {transaction
                  ? "Update your transaction details"
                  : "Record your income or expense"}
              </p>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              aria-label="Close transaction form"
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-ink-50 text-ink-600 hover:bg-ink-100"
            >
              <X size={23} />
            </button>
          </div>

          <div className="transaction-form-body space-y-5 px-4 py-5 sm:px-6">

            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-ink-50 p-1.5">
              <button
                type="button"
                aria-pressed={isExpense}
                onClick={() => changeType("expense")}
                className={`flex min-h-12 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition ${
                  isExpense
                    ? "bg-brand-800 text-on-brand shadow-sm"
                    : "text-ink-600 hover:bg-surface"
                }`}
              >
                <ArrowUpRight size={20} />
                Expense
              </button>

              <button
                type="button"
                aria-pressed={!isExpense}
                onClick={() => changeType("income")}
                className={`flex min-h-12 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition ${
                  !isExpense
                    ? "bg-income-600 text-on-brand shadow-sm"
                    : "text-ink-600 hover:bg-surface"
                }`}
              >
                <ArrowDownLeft size={20} />
                Income
              </button>
            </div>

            <div className="rounded-2xl border border-brand-100 bg-brand-50 px-4 py-5 text-center">
              <label
                htmlFor="transaction-amount"
                className="text-sm font-medium text-brand-800"
              >
                Enter amount
              </label>

              <div className="mt-2 flex items-center gap-3 rounded-xl border border-brand-200 bg-surface px-4 py-3 focus-within:ring-2 focus-within:ring-brand-200">
                <span
                  aria-hidden="true"
                  className="shrink-0 text-3xl font-semibold text-brand-600"
                >
                  {"\u20B9"}
                </span>

                <input
                  id="transaction-amount"
                  name="amount"
                  type="text"
                  inputMode="decimal"
                  maxLength={13}
                  value={formData.amount}
                  onChange={handleChange}
                  placeholder="0.00"
                  aria-invalid={Boolean(errors.amount)}
                  aria-describedby={errors.amount ? "transaction-amount-error" : undefined}
                  className="min-w-0 w-full bg-transparent text-3xl font-bold tabular-nums text-brand-900 outline-none sm:text-4xl"
                />
              </div>

              {errors.amount && (
                <p id="transaction-amount-error" className="mt-2 text-xs text-danger-600">
                  {errors.amount}
                </p>
              )}
            </div>

            <Field label="Transaction name" id="transaction-title" error={errors.title}>
              <input
                id="transaction-title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Groceries, petrol, salary"
                maxLength={100}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "transaction-title-error" : undefined}
                className={inputClass}
              />
            </Field>

            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Category" id="transaction-category" error={errors.category}>
                <select
                  id="transaction-category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? "transaction-category-error" : undefined}
                  className={inputClass}
                >
                  <option value="">
                    Select category
                  </option>

                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Payment method" id="transaction-payment" error={errors.paymentMethod}>
                <div className="relative">
                  <Wallet
                    size={18}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
                  />

                  <select
                    id="transaction-payment"
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.paymentMethod)}
                    aria-describedby={errors.paymentMethod ? "transaction-payment-error" : undefined}
                    className={`${inputClass} pl-10`}
                  >
                    <option value="">
                      Select payment method
                    </option>

                    {paymentMethods.map((method) => (
                      <option key={method} value={method}>
                        {formatPaymentMethod(method)}
                      </option>
                    ))}
                  </select>
                </div>
              </Field>
            </div>

            <Field label="Transaction date" id="transaction-date" error={errors.date}>
              <div className="relative">
                <CalendarDays
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
                />

                <input
                  id="transaction-date"
                  name="date"
                  type="date"
                  value={formData.date}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={errors.date ? "transaction-date-error" : undefined}
                  className={`${inputClass} pl-10`}
                />
              </div>
            </Field>

            <Field label="Notes (optional)" id="transaction-notes">
              <textarea
                id="transaction-notes"
                name="notes"
                rows={3}
                maxLength={500}
                value={formData.notes}
                onChange={handleChange}
                placeholder="Add additional details..."
                className={`${inputClass} resize-none`}
              />
            </Field>
          </div>

          <div className="transaction-form-footer shrink-0 border-t border-line px-4 pt-3 sm:px-6">
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary min-h-13 w-full text-base"
            >
              <Check size={21} />
              {submitting
                ? "Saving..."
                : transaction
                  ? "Update Transaction"
                  : "Save Transaction"}
            </button>
          </div>
        </form>
      </dialog>

      <SubmissionOverlay
        feedback={feedback}
        detail={formatCurrency(Number(formData.amount))}
        successCaption={
          isExpense
            ? "Expense recorded successfully"
            : "Income recorded successfully"
        }
      />
    </>
  );
}
