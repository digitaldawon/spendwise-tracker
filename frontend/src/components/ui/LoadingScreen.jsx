
import { LoaderCircle, Wallet } from "lucide-react";

export default function LoadingScreen() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-slate-50">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg">
        <Wallet size={32} />
      </div>

      <h1 className="text-2xl font-bold text-slate-900">
        SpendWise
      </h1>

      <LoaderCircle
        size={28}
        className="mt-6 animate-spin text-emerald-600"
      />

      <p className="mt-4 text-sm text-slate-500">
        Loading your account...
      </p>
    </div>
  );
}
