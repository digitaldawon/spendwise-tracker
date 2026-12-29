
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  CalendarDays,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";

const stats = [
  {
    title: "Total Balance",
    amount: "₹0.00",
    description: "Available balance",
    icon: Wallet,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Monthly Income",
    amount: "₹0.00",
    description: "Income this month",
    icon: TrendingUp,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Monthly Expenses",
    amount: "₹0.00",
    description: "Expenses this month",
    icon: TrendingDown,
    color: "bg-red-50 text-red-600",
  },
  {
    title: "Today's Spending",
    amount: "₹0.00",
    description: "Expenses recorded today",
    icon: CalendarDays,
    color: "bg-amber-50 text-amber-600",
  },
];

export default function Dashboard() {
  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome to SpendWise!
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Take control of your money, one transaction at a time.
          </p>
        </div>

        <Link
          to="/transactions"
          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          <Plus size={20} />
          Add Transaction
        </Link>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <div
                  className={`rounded-xl p-3 ${stat.color}`}
                >
                  <Icon size={22} />
                </div>
              </div>

              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                {stat.amount}
              </h2>

              <p className="mt-2 text-xs text-slate-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <h2 className="text-lg font-semibold">
            Spending Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Monitor your daily spending habits.
          </p>

          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <TrendingUp
              size={42}
              className="mb-3 text-slate-300"
            />

            <p className="font-medium text-slate-600">
              No spending data yet
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Add transactions to view your spending chart.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold">
            Expense Categories
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Understand where your money goes.
          </p>

          <div className="flex min-h-64 items-center justify-center">
            <div className="flex h-40 w-40 items-center justify-center rounded-full border-[18px] border-slate-100">
              <div className="text-center">
                <p className="text-xs text-slate-400">
                  Total spent
                </p>
                <p className="text-xl font-bold">₹0</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Recent Transactions
          </h2>

          <Link
            to="/transactions"
            className="text-sm font-medium text-emerald-600 hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="flex min-h-48 flex-col items-center justify-center text-center">
          <Wallet size={40} className="mb-3 text-slate-300" />

          <p className="font-medium text-slate-600">
            No transactions yet
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Start tracking your income and expenses.
          </p>
        </div>
      </section>
    </div>
  );
}
