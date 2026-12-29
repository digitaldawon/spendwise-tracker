
import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Trash2,
  ReceiptText,
} from "lucide-react";

import {
  formatCurrency,
  formatDate,
  formatPaymentMethod,
} from "../../utils/formatters";

export default function TransactionList({
  transactions,
  onEdit,
  onDelete,
}) {
  if (!transactions.length) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
        <div className="mb-4 rounded-2xl bg-slate-100 p-5 text-slate-400">
          <ReceiptText size={32} />
        </div>

        <h3 className="font-semibold text-slate-900">
          No transactions found
        </h3>

        <p className="mt-2 max-w-xs text-sm text-slate-500">
          Add your first transaction or change your
          filters to view your records.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Desktop table */}

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-y border-slate-100 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-4">
                Transaction
              </th>
              <th className="px-5 py-4">Category</th>
              <th className="px-5 py-4">Date</th>
              <th className="px-5 py-4">Payment</th>
              <th className="px-5 py-4 text-right">
                Amount
              </th>
              <th className="px-5 py-4 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {transactions.map((item) => {
              const isIncome =
                item.type === "income";

              const Icon = isIncome
                ? ArrowDownLeft
                : ArrowUpRight;

              return (
                <tr
                  key={item.id}
                  className="transition hover:bg-slate-50"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          isIncome
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        <Icon size={20} />
                      </div>

                      <div>
                        <p className="font-semibold text-slate-800">
                          {item.title}
                        </p>

                        <p className="mt-1 text-xs capitalize text-slate-400">
                          {item.type}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {item.category}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {formatDate(item.date)}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {formatPaymentMethod(
                      item.paymentMethod
                    )}
                  </td>

                  <td
                    className={`whitespace-nowrap px-5 py-4 text-right font-semibold ${
                      isIncome
                        ? "text-emerald-600"
                        : "text-red-600"
                    }`}
                  >
                    {isIncome ? "+" : "−"}
                    {formatCurrency(item.amount)}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        aria-label={`Edit ${item.title}`}
                        className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        aria-label={`Delete ${item.title}`}
                        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile transaction cards */}

      <div className="divide-y divide-slate-100 md:hidden">
        {transactions.map((item) => {
          const isIncome = item.type === "income";

          const Icon = isIncome
            ? ArrowDownLeft
            : ArrowUpRight;

          return (
            <div key={item.id} className="p-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    isIncome
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  <Icon size={21} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {item.title}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {item.category}
                  </p>
                </div>

                <p
                  className={`shrink-0 text-sm font-bold ${
                    isIncome
                      ? "text-emerald-600"
                      : "text-red-600"
                  }`}
                >
                  {isIncome ? "+" : "−"}
                  {formatCurrency(item.amount)}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <p className="text-xs text-slate-400">
                  {formatDate(item.date)} ·{" "}
                  {formatPaymentMethod(
                    item.paymentMethod
                  )}
                </p>

                <div className="flex gap-2">
                  <button
                    type="button"
                    aria-label={`Edit ${item.title}`}
                    onClick={() => onEdit(item)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    aria-label={`Delete ${item.title}`}
                    onClick={() => onDelete(item)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
