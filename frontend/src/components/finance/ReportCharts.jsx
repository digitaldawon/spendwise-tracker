import { useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { Empty } from "./FinanceUI";
import { formatCurrency } from "../../utils/formatters";

const colors = Array.from(
  { length: 8 },
  (_, index) => `var(--chart-category-${index + 1})`
);

const compact = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

function groupByWeek(data) {
  const groups = new Map();

  for (const row of data) {
    const day = Number(row.date.slice(-2));
    const week = Math.floor((day - 1) / 7);

    if (!groups.has(week)) {
      groups.set(week, {
        first: day,
        last: day,
        income: 0,
        expense: 0,
      });
    }

    const current = groups.get(week);

    current.last = day;
    current.income += Math.round(row.income * 100);
    current.expense += Math.round(row.expense * 100);
  }

  return Array.from(groups.values()).map((row) => ({
    label:
      row.first === row.last
        ? String(row.first)
        : `${row.first}\u2013${row.last}`,
    income: row.income / 100,
    expense: row.expense / 100,
  }));
}

export function ReportCashFlow({ data = [] }) {
  const [view, setView] = useState("weekly");

  const chartData = view === "weekly"
    ? groupByWeek(data)
    : data.map((row) => ({
        label: String(Number(row.date.slice(-2))),
        income: row.income,
        expense: row.expense,
      }));

  const hasData = data.some(
    (row) => row.income > 0 || row.expense > 0
  );

  return (
    <section className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-panel sm:p-5">

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-bold text-ink-900">
            Cash flow
          </h2>

          <p className="mt-1 text-xs text-ink-500">
            Income compared with expenses
          </p>
        </div>

        <div className="flex rounded-xl bg-ink-50 p-1">
          {[
            ["daily", "Daily"],
            ["weekly", "Weekly"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() => setView(value)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                view === value
                  ? "bg-brand-800 text-on-brand"
                  : "text-ink-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {!hasData ? (
        <Empty />
      ) : (
        <>
          <div className="mt-5 h-64 min-w-0 w-full sm:h-80">
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={1}
            >
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 4, left: 0, bottom: 0 }}
                barGap={3}
              >
                <CartesianGrid
                  stroke="var(--chart-grid)"
                  vertical={false}
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  minTickGap={14}
                  interval="preserveStartEnd"
                  tick={{
                    fontSize: 10,
                    fill: "var(--chart-tick)",
                  }}
                />

                <YAxis
                  width={42}
                  tickFormatter={(value) => compact.format(value)}
                  tickLine={false}
                  axisLine={false}
                  tick={{
                    fontSize: 10,
                    fill: "var(--chart-tick)",
                  }}
                />

                <Tooltip
                  formatter={(value, name) => [
                    formatCurrency(value),
                    name,
                  ]}
                  labelFormatter={(value) =>
                    view === "daily"
                      ? `Day ${value}`
                      : `Days ${value}`
                  }
                  cursor={{ fill: "var(--chart-hover)" }}
                />

                <Bar
                  dataKey="income"
                  name="Income"
                  fill="var(--chart-income)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                  isAnimationActive={false}
                />

                <Bar
                  dataKey="expense"
                  name="Expenses"
                  fill="var(--chart-expense)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                  isAnimationActive={false}
                />

              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-4 text-xs text-ink-600">
            <span className="flex items-center gap-1.5">
              <i className="size-2.5 rounded-sm bg-income-600" />
              Income
            </span>

            <span className="flex items-center gap-1.5">
              <i className="size-2.5 rounded-sm bg-danger-600" />
              Expenses
            </span>
          </div>

          {view === "weekly" && (
            <p className="mt-2 text-center text-xs text-ink-400">
              Seven-day groups starting from the first day of the month.
            </p>
          )}
        </>
      )}
    </section>
  );
}

export function ReportSpending({ data = [], total = 0 }) {
  const expenses = data
    .filter(
      (row) => row.type === "expense" && row.amount > 0
    )
    .sort((a, b) => b.amount - a.amount);

  const top = expenses.slice(0, 5);

  const remaining = expenses
    .slice(5)
    .reduce(
      (sum, row) => sum + Math.round(row.amount * 100),
      0
    ) / 100;

  const chart = remaining > 0
    ? [...top, {
        category: "Other categories",
        amount: remaining,
      }]
    : top;

  return (
    <section className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-panel sm:p-5">
      <h2 className="font-bold text-ink-900">
        Spending distribution
      </h2>

      <p className="mt-1 text-xs text-ink-500">
        Share of total recorded expenses
      </p>

      {!chart.length ? (
        <Empty
          title="No expenses yet"
          description="Your spending breakdown will appear here."
        />
      ) : (
        <>
          <div className="relative mx-auto mt-4 h-56 w-full max-w-64">

            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={1}
            >
              <PieChart>
                <Pie
                  data={chart}
                  dataKey="amount"
                  nameKey="category"
                  innerRadius="68%"
                  outerRadius="91%"
                  paddingAngle={2}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {chart.map((row, index) => (
                    <Cell
                      key={index}
                      fill={colors[index % colors.length]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-10 text-center">
              <p className="text-xs text-ink-500">
                Total spent
              </p>

              <p className="mt-1 break-words text-sm font-bold tabular-nums text-ink-900">
                {formatCurrency(total)}
              </p>
            </div>
          </div>

          <div className="mt-3 space-y-3">
            {chart.map((row, index) => (
              <div
                key={index}
                className="flex items-center gap-2 text-sm"
              >
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{
                    background: colors[index % colors.length],
                  }}
                />

                <div className="min-w-0 flex-1">
                  <p className="break-words text-xs font-medium text-ink-700">
                    {row.category}
                  </p>

                  <p className="text-xs text-ink-500">
                    {total > 0
                      ? `${Math.round(row.amount / total * 100)}%`
                      : "0%"}
                  </p>
                </div>

                <p className="shrink-0 text-xs font-semibold tabular-nums text-ink-900">
                  {formatCurrency(row.amount)}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
