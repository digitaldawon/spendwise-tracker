import { useState } from "react";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ArrowDownLeft,
  ArrowUpRight,
  ReceiptText,
  Activity,
} from "lucide-react";

import useFinance from "../../hooks/useFinance";

import {
  getLocalDate,
  formatCurrency,
  monthLabel,
} from "../../utils/formatters";

import {
  LoadingFinance,
  Empty,
} from "../../components/finance/FinanceUI";

import {
  ReportCashFlow,
  ReportSpending,
} from "../../components/finance/ReportCharts";

function ReportPeriod({ month, onChange }) {
  const currentMonth = getLocalDate().slice(0, 7);

  const move = (direction) => {
    const date = new Date(`${month}-01T00:00:00Z`);

    date.setUTCMonth(date.getUTCMonth() + direction);

    const next = date.toISOString().slice(0, 7);

    if (
      next >= "2000-01" &&
      next <= currentMonth
    ) {
      onChange(next);
    }
  };

  return (
    <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-line bg-surface p-2 shadow-panel">

      <button
        type="button"
        disabled={month <= "2000-01"}
        onClick={() => move(-1)}
        aria-label="Previous month"
        className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-ink-50 text-brand-700 hover:bg-brand-50 disabled:opacity-30"
      >
        <ChevronLeft size={22} />
      </button>

      <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
        <CalendarDays
          size={19}
          className="shrink-0 text-brand-600"
        />

        <input
          type="month"
          aria-label="Select reporting month"
          value={month}
          min="2000-01"
          max={currentMonth}
          onChange={(event) => {
            const value = event.target.value;

            if (
              value &&
              value >= "2000-01" &&
              value <= currentMonth
            ) {
              onChange(value);
            }
          }}
          className="min-w-0 w-full max-w-44 bg-transparent text-base font-semibold text-ink-900 outline-none"
        />
      </div>

      <button
        type="button"
        disabled={month >= currentMonth}
        onClick={() => move(1)}
        aria-label="Next month"
        className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-ink-50 text-brand-700 hover:bg-brand-50 disabled:opacity-30"
      >
        <ChevronRight size={22} />
      </button>
    </div>
  );
}

function MonthlyOverview({ data }) {
  const income = data.monthIncome || 0;
  const expense = data.monthExpense || 0;
  const net = data.monthNet || 0;

  const expenseRatio = income > 0
    ? expense / income * 100
    : 0;

  const activeDays = (data.trend || []).filter(
    (row) => row.income > 0 || row.expense > 0
  ).length;

  return (
    <>
      <section className="brand-hero min-w-0 rounded-2xl p-5 shadow-panel sm:p-7">

        <p className="text-sm font-medium text-on-brand-soft">
          Net cash flow
        </p>

        <p className="mt-2 break-words text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
          {formatCurrency(net)}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/15 pt-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-on-brand-soft">
              <ArrowDownLeft size={16} />
              Income
            </div>

            <p className="mt-2 break-words text-lg font-bold tabular-nums sm:text-2xl">
              {formatCurrency(income)}
            </p>
          </div>

          <div className="min-w-0 border-l border-white/15 pl-3">
            <div className="flex items-center gap-1.5 text-xs text-on-brand-soft">
              <ArrowUpRight size={16} />
              Expenses
            </div>

            <p className="mt-2 break-words text-lg font-bold tabular-nums sm:text-2xl">
              {formatCurrency(expense)}
            </p>
          </div>
        </div>

        {income > 0 ? (
          <div className="mt-5">
            <div className="h-2.5 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-gold-500 transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.max(0, expenseRatio))}%`,
                }}
              />
            </div>

            <p className="mt-2 text-xs text-on-brand-soft">
              {expenseRatio.toLocaleString("en-IN", {
                maximumFractionDigits: 1,
              })}% of recorded income spent
            </p>
          </div>
        ) : (
          <p className="mt-4 text-xs text-on-brand-soft">
            No income recorded this month.
          </p>
        )}
      </section>

      <div className="grid grid-cols-2 gap-3">

        <div className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-panel">
          <ReceiptText size={22} className="text-brand-600" />

          <p className="mt-3 text-xs font-medium text-ink-500">
            Transactions
          </p>

          <p className="mt-1 text-2xl font-bold text-ink-900">
            {data.monthCount || 0}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-panel">
          <Activity size={22} className="text-accent-600" />

          <p className="mt-3 text-xs font-medium text-ink-500">
            Active days
          </p>

          <p className="mt-1 text-2xl font-bold text-ink-900">
            {activeDays}
          </p>
        </div>

      </div>
    </>
  );
}

function CategoryBreakdown({ data }) {
  const [type, setType] = useState("expense");

  const rows = (data.categoriesSummary || [])
    .filter(
      (row) => type === "all" || row.type === type
    )
    .sort((a, b) => b.amount - a.amount);

  return (
    <section className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-panel sm:p-5">

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold text-ink-900">
          Category breakdown
        </h2>

        <div className="grid grid-cols-3 rounded-xl bg-ink-50 p-1">
          {[
            ["expense", "Expenses"],
            ["income", "Income"],
            ["all", "All"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={type === value}
              onClick={() => setType(value)}
              className={`min-h-9 rounded-lg px-3 text-xs font-semibold ${
                type === value
                  ? "bg-brand-800 text-on-brand"
                  : "text-ink-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {!rows.length ? (
        <Empty
          title="No categories to display"
          description="Record transactions to see category totals."
        />
      ) : (
        <div className="mt-5 divide-y divide-line">
          {rows.map((row) => {
            const income = row.type === "income";

            const total = income
              ? data.monthIncome
              : data.monthExpense;

            const share = total > 0
              ? row.amount / total * 100
              : 0;

            const Icon = income
              ? ArrowDownLeft
              : ArrowUpRight;

            return (
              <div
                key={`${row.type}-${row.category}`}
                className="py-4 first:pt-0 last:pb-0"
              >
                <div className="flex items-start gap-3">
                  <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                    income
                      ? "bg-income-50 text-income-600"
                      : "bg-danger-50 text-danger-600"
                  }`}>
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-sm font-semibold text-ink-900">
                      {row.category}
                    </h3>

                    <p className="mt-1 text-xs text-ink-500">
                      {row.count}{" "}
                      {row.count === 1 ? "entry" : "entries"}
                      {type === "all"
                        ? ` - ${income ? "Income" : "Expense"}`
                        : ""}
                    </p>
                  </div>

                  <div className="max-w-[45%] shrink-0 break-words text-right">
                    <p className="text-sm font-bold tabular-nums text-ink-900">
                      {formatCurrency(row.amount)}
                    </p>

                    <p className="mt-1 text-xs text-ink-500">
                      {share.toFixed(1)}%
                    </p>
                  </div>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-ink-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      income
                        ? "bg-income-600"
                        : "bg-danger-500"
                    }`}
                    style={{
                      width: `${Math.min(100, Math.max(0, share))}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function Analytics() {
  const [month, setMonth] = useState(
    getLocalDate().slice(0, 7)
  );

  const {
    data,
    loading,
    error,
    refresh,
  } = useFinance(month);

  return (
    <div className="min-w-0 space-y-5">

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
            Analytics
          </h1>

          <p className="mt-1 text-sm text-ink-500">
            Financial overview for {monthLabel(month)}
          </p>
        </div>

        <div className="w-full sm:w-auto">
          <ReportPeriod
            month={month}
            onChange={setMonth}
          />
        </div>
      </div>

      {error ? (
        <LoadingFinance
          error={error}
          onRetry={refresh}
        />
      ) : loading || !data ? (

        <div
          role="status"
          aria-label="Loading analytics"
          className="space-y-4 motion-safe:animate-pulse"
        >
          <div className="h-52 rounded-2xl bg-brand-100" />

          <div className="grid grid-cols-2 gap-3">
            <div className="h-28 rounded-2xl bg-ink-100" />
            <div className="h-28 rounded-2xl bg-ink-100" />
          </div>

          <div className="h-72 rounded-2xl bg-ink-100" />
        </div>

      ) : (
        <>
          <MonthlyOverview data={data} />

          <div className="grid min-w-0 gap-4 xl:grid-cols-[1.4fr_1fr]">
            <ReportCashFlow data={data.trend} />

            <ReportSpending
              data={data.categoriesSummary}
              total={data.monthExpense}
            />
          </div>

          <CategoryBreakdown data={data} />
        </>
      )}
    </div>
  );
}
