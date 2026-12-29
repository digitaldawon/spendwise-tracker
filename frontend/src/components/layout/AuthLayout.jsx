
import { Outlet } from "react-router-dom";
import {
  Wallet,
  CircleCheck,
  TrendingUp,
} from "lucide-react";
import Logo from "../ui/Logo";

const features = [
  "Track every rupee you spend",
  "Understand your spending habits",
  "Manage your monthly budgets",
  "Receive daily email reports",
];

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      {/* Left Section */}
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-emerald-950 p-12 text-white lg:flex xl:p-16">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-500/10" />
        <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-emerald-500/10" />

        <div className="relative flex items-center gap-3">
          <div className="rounded-xl bg-emerald-600 p-3">
            <Wallet size={28} />
          </div>

          <span className="text-2xl font-bold">
            SpendWise
          </span>
        </div>

        <div className="relative max-w-lg space-y-8">
          <div>
            <h1 className="text-4xl font-bold leading-tight xl:text-5xl">
              Small expenses.
              <br />
              <span className="text-emerald-400">
                Smarter decisions.
              </span>
            </h1>

            <p className="mt-5 text-lg leading-relaxed text-emerald-100/70">
              Take control of your daily spending and
              build better financial habits with SpendWise.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-emerald-200">
                  Your monthly savings
                </p>

                <h2 className="mt-2 text-3xl font-bold">
                  ₹12,450
                </h2>

                <p className="mt-1 text-xs text-emerald-200/60">
                  Illustrative example
                </p>
              </div>

              <div className="rounded-xl bg-emerald-500/20 p-3 text-emerald-300">
                <TrendingUp size={28} />
              </div>
            </div>

            <svg
              viewBox="0 0 320 90"
              className="mt-6 w-full"
              aria-hidden="true"
            >
              <path
                d="M0 80 L40 65 L80 70 L120 40 L160 50 L200 20 L240 35 L280 12 L320 0"
                fill="none"
                stroke="#6ee7b7"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="space-y-4">
            {features.map((feature) => (
              <div
                key={feature}
                className="flex items-center gap-3"
              >
                <CircleCheck
                  size={20}
                  className="shrink-0 text-emerald-400"
                />

                <span className="text-sm text-emerald-50">
                  {feature}
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-sm text-emerald-200/60">
          © {new Date().getFullYear()} SpendWise.
          All rights reserved.
        </p>
      </section>

      {/* Right Section */}
      <section className="flex min-h-screen flex-col items-center justify-center px-6 py-10 sm:px-12">
        <div className="mb-10 lg:hidden">
          <Logo />
        </div>

        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </section>
    </div>
  );
}
