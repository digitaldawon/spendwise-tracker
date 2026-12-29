import { LoaderCircle } from "lucide-react";
import Logo from "./Logo";
export default function LoadingScreen() {
  return <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas" role="status"><Logo className="!w-48"/><LoaderCircle size={28} className="mt-6 animate-spin text-brand-700"/><p className="mt-4 text-sm text-ink-500">Loading your account…</p></div>;
}
