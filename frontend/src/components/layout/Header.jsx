import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";

import { navigation } from "../../constants/navigation";
import Logo from "../ui/Logo";
import useAuth from "../../hooks/useAuth";
import LogoutButton from "../ui/LogoutButton";

export default function Header() {
  const { pathname } = useLocation();
  const { user } = useAuth();

  // Supports main pages and nested routes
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
    <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b border-line bg-surface/95 backdrop-blur px-4 sm:px-6 lg:px-8">

      {/* Mobile logo */}
      <Link to="/dashboard" className="lg:hidden">
        <Logo className="!w-[72px]" />
      </Link>

      {/* Desktop page title */}
      <p className="hidden lg:block text-sm font-semibold text-ink-700">
        {page?.label || "Dashboard"}
      </p>

      {/* User profile */}
      <div className="flex items-center gap-3">
        <Link
          to="/settings"
          className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-ink-50"
          aria-label="Account settings"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
            {initials}
          </span>

          <div className="hidden sm:block max-w-36 text-left">
            <p className="truncate font-semibold text-sm text-ink-800">
              {user?.name || "User"}
            </p>

            <p className="text-xs text-ink-500">
              Personal account
            </p>
          </div>

          <ChevronDown
            size={15}
            className="text-ink-400 hidden sm:block"
          />
        </Link>

        {/* Mobile logout */}
        <div className="lg:hidden">
          <LogoutButton compact />
        </div>
      </div>
    </header>
  );
}