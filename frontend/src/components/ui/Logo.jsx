
import { Wallet } from "lucide-react";

export default function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 shadow-sm">
        <Wallet size={24} className="text-white" />
      </div>

      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          Spend<span className="text-emerald-600">Wise</span>
        </h1>

        <p className="text-[10px] font-medium text-slate-500">
          PERSONAL FINANCE TRACKER
        </p>
      </div>
    </div>
  );
}
