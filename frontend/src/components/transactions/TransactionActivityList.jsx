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

function TransactionIcon({ income }) {
  const Icon = income ? ArrowDownLeft : ArrowUpRight;

  return (
    <div
      className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
        income
          ? "bg-income-50 text-income-600"
          : "bg-danger-50 text-danger-600"
      }`}
    >
      <Icon size={21} />
    </div>
  );
}

function Amount({ item }) {
  const income = item.type === "income";

  return (
    <span
      className={`font-bold tabular-nums ${
        income ? "text-income-600" : "text-danger-600"
      }`}
    >
      {income ? "+" : "\u2212"}
      {formatCurrency(item.amount)}
    </span>
  );
}

function Actions({ item, onEdit, onDelete }) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={() => onEdit(item)}
        aria-label={`Edit ${item.title}`}
        className="flex size-11 items-center justify-center rounded-xl text-brand-700 hover:bg-brand-50"
      >
        <Pencil size={18} />
      </button>

      <button
        type="button"
        onClick={() => onDelete(item)}
        aria-label={`Delete ${item.title}`}
        className="flex size-11 items-center justify-center rounded-xl text-danger-600 hover:bg-danger-50"
      >
        <Trash2 size={18} />
      </button>
    </div>
  );
}

export default function TransactionActivityList({
  transactions,
  onEdit,
  onDelete,
}) {
  if (!transactions.length) {
    return (
      <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
        <div className="mb-4 rounded-2xl bg-brand-50 p-5 text-brand-600">
          <ReceiptText size={32} />
        </div>

        <h3 className="font-bold text-ink-900">
          No transactions found
        </h3>

        <p className="mt-2 max-w-xs text-sm text-ink-500">
          Add a transaction or change your filters.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto xl:block">
        <table className="w-full text-left text-sm">
          <thead className="border-y border-line bg-ink-50 text-xs font-semibold text-ink-500">
            <tr>
              <th className="px-5 py-4">Transaction</th>
              <th className="px-4 py-4">Category</th>
              <th className="px-4 py-4">Date</th>
              <th className="px-4 py-4">Payment</th>
              <th className="px-4 py-4 text-right">Amount</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            {transactions.map((item) => (
              <tr
                key={item.id}
                className="transition-colors hover:bg-ink-50"
              >
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <TransactionIcon income={item.type === "income"} />

                    <div className="min-w-0">
                      <p className="max-w-56 break-words font-semibold text-ink-900">
                        {item.title}
                      </p>

                      <p className="mt-1 text-xs capitalize text-ink-500">
                        {item.type}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-4 text-ink-600">
                  {item.category}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-ink-600">
                  {formatDate(item.date)}
                </td>

                <td className="px-4 py-4 text-ink-600">
                  {formatPaymentMethod(item.paymentMethod)}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-right">
                  <Amount item={item} />
                </td>

                <td className="px-5 py-3">
                  <div className="flex justify-end">
                    <Actions
                      item={item}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 p-3 sm:grid-cols-2 sm:p-4 xl:hidden">
        {transactions.map((item) => (
          <article
            key={item.id}
            className="min-w-0 rounded-2xl border border-line bg-surface p-3 shadow-panel"
          >
            <div className="flex items-start gap-2.5">
              <TransactionIcon income={item.type === "income"} />

              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-semibold text-ink-900">
                  {item.title}
                </p>

                <p className="mt-1 break-words text-xs text-ink-500">
                  {item.category}
                </p>
              </div>

              <div className="max-w-[45%] shrink-0 break-words text-right text-sm">
                <Amount item={item} />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="rounded-lg bg-ink-50 px-2 py-1 text-xs text-ink-600">
                {formatPaymentMethod(item.paymentMethod)}
              </span>

              <span className="rounded-lg bg-ink-50 px-2 py-1 text-xs capitalize text-ink-600">
                {item.type}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-1.5">
              <span className="text-xs text-ink-500">
                {formatDate(item.date)}
              </span>

              <Actions
                item={item}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
