import { NavLink } from "react-router-dom";

import {
  ArrowLeftRight,
  ShoppingBag,
  HandCoins,
} from "lucide-react";

const items = [
  {
    label: "Transactions",
    path: "/transactions",
    icon: ArrowLeftRight,
  },
  {
    label: "Daily Items",
    path: "/daily-items",
    icon: ShoppingBag,
  },
  {
    label: "Debts & Dues",
    path: "/debts",
    icon: HandCoins,
  },
];

export default function MobileQuickNavigation() {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="mobile-quick-navigation fixed inset-x-3 z-30 mx-auto grid max-w-[440px] grid-cols-3 gap-1 rounded-[24px] p-2 lg:hidden"
    >
      {items.map(({ label, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          className={({ isActive }) =>
            `flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl px-1 py-3 transition-all duration-200 ${
              isActive
                ? "bg-white/15 text-gold-300"
                : "text-white/90 hover:bg-white/10"
            }`
          }
        >
          <Icon size={23} strokeWidth={1.9} />

          <span className="text-center text-[11px] font-semibold leading-tight">
            {label}
          </span>
        </NavLink>
      ))}
    </nav>
  );
}