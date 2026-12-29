import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";

import { navigation } from "../../constants/navigation";
import Logo from "../ui/Logo";
import useAuth from "../../hooks/useAuth";
import MobileNavigation from "./MobileNavigation";

export default function Header() {
  const { pathname } = useLocation();
  const { user } = useAuth();

  const page = navigation.find(
    (item) =>
      pathname === item.path ||
      pathname.startsWith(item.path + "/")
  );

  const initials = (user?.name || "User")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  return (
    <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b border-line bg-surface/95 px-4 backdrop-blur sm:px-6 lg:px-8">

      <div className="flex min-w-0 items-center gap-2 lg:hidden">
        <MobileNavigation />

        <Link to="/dashboard" aria-label="Dashboard">
          <Logo className="!w-[72px]" />
        </Link>
      </div>

      <p className="hidden text-sm font-semibold text-ink-700 lg:block">
        {page?.label || "Dashboard"}
      </p>

      <div className="flex shrink-0 items-center gap-3">
        <Link
          to="/settings"
          className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-ink-50"
          aria-label="Account settings"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
            {initials}
          </span>

          <div className="hidden max-w-36 text-left sm:block">
            <p className="truncate text-sm font-semibold text-ink-800">
              {user?.name || "User"}
            </p>

            <p className="text-xs text-ink-500">
              Personal account
            </p>
          </div>

          <ChevronDown
            size={15}
            className="hidden text-ink-400 sm:block"
          />
        </Link>
      </div>

    </header>
  );
}
