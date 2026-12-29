
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  ReceiptText,
} from "lucide-react";

import {
  formatCurrency,
} from "../../utils/formatters";

export default function TransactionSummary({
  summary,
}) {
  const cards = [
    {
      label: "Total Income",
      value: formatCurrency(summary?.totalIncome),
      icon: ArrowDownLeft,
      color: "text-income-600",
      background: "bg-income-50",
    },
    {
      label: "Total Expenses",
      value: formatCurrency(summary?.totalExpense),
      icon: ArrowUpRight,
      color: "text-danger-600",
      background: "bg-danger-50",
    },
    {
      label: "Net cash flow",
      value: formatCurrency(summary?.balance),
      icon: Wallet,
      color: "text-brand-600",
      background: "bg-brand-50",
    },
    {
      label: "Transactions",
      value: summary?.totalTransactions || 0,
      icon: ReceiptText,
      color: "text-accent-600",
      background: "bg-accent-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-5">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.label}
            className="min-w-0 rounded-2xl border border-ink-200 bg-surface p-4 sm:p-5"
          >
            <div
              className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${card.background} ${card.color}`}
            >
              <Icon size={21} />
            </div>

            <p className="text-xs font-medium text-ink-500 sm:text-sm">
              {card.label}
            </p>

            <h3
              className={`mt-2 break-all text-lg font-bold sm:text-2xl ${card.color}`}
            >
              {card.value}
            </h3>
          </div>
        );
      })}
    </div>
  );
}
