import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";

import useAuth from "../../hooks/useAuth";

export default function LogoutButton({
  compact = false,
}) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    if (loading) return;

    setLoading(true);

    try {
      await logout();

      toast.success("Logged out successfully");

      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to logout. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      title="Logout"
      aria-label="Logout"
      className={`flex items-center gap-3 rounded-xl
        text-sm font-medium text-danger-600
        transition hover:bg-danger-50
        disabled:opacity-50 ${
          compact
            ? "p-2.5"
            : "w-full px-4 py-3"
        }`}
    >
      {loading ? (
        <LoaderCircle
          size={20}
          className="animate-spin"
        />
      ) : (
        <LogOut size={20} />
      )}

      {!compact && (
        <span>
          {loading ? "Logging out..." : "Logout"}
        </span>
      )}
    </button>
  );
}