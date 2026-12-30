import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Wallet,
  Layers,
  Settings,
  ShoppingBag,
  HandCoins,
} from "lucide-react";

export const navigation = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Transactions",
    path: "/transactions",
    icon: ArrowLeftRight,
  },
  {
    label: "Analytics",
    path: "/analytics",
    icon: ChartNoAxesCombined,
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
  {
    label: "Budgets",
    path: "/budgets",
    icon: Wallet,
  },
  {
    label: "Categories",
    path: "/categories",
    icon: Layers,
  },
  {
    label: "Settings",
    path: "/settings",
    icon: Settings,
  },
];