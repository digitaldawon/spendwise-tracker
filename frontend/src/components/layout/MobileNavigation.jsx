
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Wallet,
  Settings,
} from "lucide-react";

const mobileNavigation = [
  {
    label: "Home",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "History",
    path: "/transactions",
    icon: ArrowLeftRight,
  },
  {
    label: "Reports",
    path: "/analytics",
    icon: ChartNoAxesCombined,
  },
  {
    label: "Budgets",
    path: "/budgets",
    icon: Wallet,
  },
  {
    label: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

export default function MobileNavigation() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white px-2 pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="grid h-17 grid-cols-5">
        {mobileNavigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  isActive
                    ? "text-emerald-600"
                    : "text-slate-500 hover:text-emerald-600"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`rounded-xl px-3 py-1.5 ${
                      isActive ? "bg-emerald-50" : ""
                    }`}
                  >
                    <Icon size={21} />
                  </div>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
