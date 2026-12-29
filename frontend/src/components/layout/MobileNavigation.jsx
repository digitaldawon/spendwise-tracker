import { useCallback, useEffect, useId, useRef } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { navigation } from "../../constants/navigation";
import Logo from "../ui/Logo";
import LogoutButton from "../ui/LogoutButton";

export default function MobileNavigation() {
  const dialogRef = useRef(null);
  const dialogId = useId();
  const { pathname } = useLocation();

  const openMenu = () => {
    if (dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  };

  const closeMenu = useCallback(() => {
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
  }, []);

  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");

    const handleResize = () => {
      if (media.matches) closeMenu();
    };

    media.addEventListener("change", handleResize);

    return () => {
      media.removeEventListener("change", handleResize);
    };
  }, [closeMenu]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={openMenu}
        aria-label="Open navigation menu"
        aria-haspopup="dialog"
        aria-controls={dialogId}
        className="flex size-10 shrink-0 items-center justify-center rounded-xl text-brand-800 hover:bg-brand-50 transition-colors"
      >
        <Menu size={25} strokeWidth={2} />
      </button>

      <dialog
        id={dialogId}
        ref={dialogRef}
        aria-label="Mobile navigation menu"
        className="mobile-navigation-drawer bg-surface text-ink-900 shadow-2xl"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeMenu();
          }
        }}
      >
        <div className="flex h-full flex-col">

          <div className="relative flex h-28 shrink-0 items-center justify-center border-b border-line">
            <Link to="/dashboard" onClick={closeMenu}>
              <Logo className="!w-[120px]" />
            </Link>

            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close navigation menu"
              className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-xl bg-ink-50 text-ink-600 hover:bg-brand-50"
            >
              <X size={20} />
            </button>
          </div>

          <nav
            aria-label="Mobile navigation"
            className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain px-3 py-5"
          >
            {navigation.map(({ path, label, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                onClick={closeMenu}
                className={({ isActive }) =>
                  "relative flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm transition-colors " +
                  (isActive
                    ? "bg-brand-50 font-semibold text-brand-700"
                    : "font-medium text-ink-600 hover:bg-ink-50 hover:text-ink-900")
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 h-6 w-[3px] rounded-r-full bg-brand-700" />
                    )}

                    <Icon size={20} />
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="shrink-0 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <LogoutButton />
          </div>

        </div>
      </dialog>
    </div>
  );
}
