
import { Bell,  UserRound } from "lucide-react";
import { useLocation } from "react-router-dom";
import { navigation } from "../../constants/navigation";
import Logo from "../ui/Logo";
import useAuth from "../../hooks/useAuth";
import LogoutButton from "../ui/LogoutButton";

export default function Header() {
  const { pathname } = useLocation();
const { user } = useAuth();
  const currentPage = navigation.find(
    (item) => item.path === pathname
  );

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="lg:hidden">
        <Logo />
      </div>

      <div className="hidden lg:block">
        <h2 className="text-xl font-semibold text-slate-900">
          {currentPage?.label || "Dashboard"}
        </h2>
        <p className="text-sm text-slate-500">
          Manage your personal finances
        </p>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <button
          type="button"
          aria-label="Notifications"
          disabled
          className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500"
        >
          <Bell size={20} />
        </button>

        <div className="hidden h-9 w-px bg-slate-200 sm:block" />

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <UserRound size={20} />
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              {user?.name || "User"}
            </p>
            <p className="text-xs text-slate-500">
              Personal account
            </p>
          </div>

          <div className="lg:hidden">
  <LogoutButton compact />
</div>
        </div>
      </div>
    </header>
  );
}
