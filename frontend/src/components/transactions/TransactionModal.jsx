
import { useEffect, useRef, useState } from "react";

import {
  X,
  ArrowDownLeft,
  ArrowUpRight,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  transactionService,
} from "../../services/transaction.service";

import {
  getLocalDate,
  formatPaymentMethod,
} from "../../utils/formatters";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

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
      transaction?.paymentMethod || "upi",
    date: transaction
      ? getLocalDate(transaction.date)
      : getLocalDate(),
    notes: transaction?.notes || "",
  }));

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const categories =
    options?.categories?.[formData.type] || [];

  const paymentMethods =
    options?.paymentMethods || [];

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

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

  const changeType = (type) => {
    setFormData((prev) => ({
      ...prev,
      type,
      category: "",
    }));

    setErrors({});
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Enter a transaction title";
    }

    if (
      !/^\d+(\.\d{1,2})?$/.test(formData.amount) ||
      Number(formData.amount) <= 0 ||
      Number(formData.amount) > 1000000000
    ) {
      newErrors.amount = "Enter a valid amount";
    }

    if (!categories.includes(formData.category)) {
      newErrors.category = "Select a category";
    }

    if (!paymentMethods.includes(formData.paymentMethod)) {
      newErrors.paymentMethod =
        "Select a payment method";
    }

    if (!formData.date) {
      newErrors.date = "Select a date";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting || !validate()) return;

    setSubmitting(true);

    try {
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

      toast.success(data.message);

      onSuccess();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to save transaction"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();

        if (!submitting) onClose();
      }}
      aria-labelledby="transaction-modal-title"
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-slate-950/50"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
        <div>
          <h2
            id="transaction-modal-title"
            className="text-xl font-bold text-slate-900"
          >
            {transaction
              ? "Edit Transaction"
              : "Add Transaction"}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Keep track of your money.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close modal"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <X size={22} />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 p-6"
      >
        {/* Transaction type */}

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => changeType("expense")}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
              formData.type === "expense"
                ? "border-red-200 bg-red-50 text-red-600"
                : "border-slate-200 text-slate-500"
            }`}
          >
            <ArrowUpRight size={19} />
            Expense
          </button>

          <button
            type="button"
            onClick={() => changeType("income")}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
              formData.type === "income"
                ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                : "border-slate-200 text-slate-500"
            }`}
          >
            <ArrowDownLeft size={19} />
            Income
          </button>
        </div>

        {/* Amount */}

        <div>
          <label
            htmlFor="transaction-amount"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Amount
          </label>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-semibold text-slate-400">
              ₹
            </span>

            <input
              id="transaction-amount"
              type="number"
              inputMode="decimal"
              name="amount"
              min="0.01"
              step="0.01"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              className="w-full rounded-xl border border-slate-200 py-4 pl-11 pr-4 text-3xl font-bold text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>

          {errors.amount && (
            <p className="mt-1 text-xs text-red-500">
              {errors.amount}
            </p>
          )}
        </div>

        {/* Title */}

        <div>
          <label
            htmlFor="transaction-title"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Transaction title
          </label>

          <input
            id="transaction-title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Morning tea"
            maxLength={100}
            className={inputClass}
          />

          {errors.title && (
            <p className="mt-1 text-xs text-red-500">
              {errors.title}
            </p>
          )}
        </div>

        {/* Category and payment method */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="transaction-category"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Category
            </label>

            <select
              id="transaction-category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">
                Select category
              </option>

              {categories.map((category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              ))}
            </select>

            {errors.category && (
              <p className="mt-1 text-xs text-red-500">
                {errors.category}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="transaction-payment"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Payment method
            </label>

            <select
              id="transaction-payment"
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleChange}
              className={inputClass}
            >
              {paymentMethods.map((method) => (
                <option key={method} value={method}>
                  {formatPaymentMethod(method)}
                </option>
              ))}
            </select>

            {errors.paymentMethod && (
              <p className="mt-1 text-xs text-red-500">
                {errors.paymentMethod}
              </p>
            )}
          </div>
        </div>

        {/* Date */}

        <div>
          <label
            htmlFor="transaction-date"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Transaction date
          </label>

          <input
            id="transaction-date"
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className={inputClass}
          />

          {errors.date && (
            <p className="mt-1 text-xs text-red-500">
              {errors.date}
            </p>
          )}
        </div>

        {/* Notes */}

        <div>
          <label
            htmlFor="transaction-notes"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Notes (optional)
          </label>

          <textarea
            id="transaction-notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Add additional details..."
            rows={3}
            maxLength={500}
            className={`${inputClass} resize-none`}
          />
        </div>

        {/* Submit */}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && (
            <LoaderCircle
              size={19}
              className="animate-spin"
            />
          )}

          {submitting
            ? "Saving..."
            : transaction
              ? "Update Transaction"
              : "Save Transaction"}
        </button>
      </form>
    </dialog>
  );
}
