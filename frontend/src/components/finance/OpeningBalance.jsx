import { useState } from "react";
import { Wallet, X } from "lucide-react";
import toast from "react-hot-toast";
import { financeService } from "../../services/finance.service";
import { formatCurrency, getLocalDate } from "../../utils/formatters";
import { inputClass, primary, secondary } from "./FinanceUI";
export default function OpeningBalance({ value, onSaved, onCancel }) {
  const [amount, setAmount] = useState(value ? String(value.amount) : "");
  const [date, setDate] = useState(value?.date || getLocalDate());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function save(event) {
    event.preventDefault();
    if (amount.trim() === "" || !/^-?\d+(\.\d{1,2})?$/.test(amount.trim()) || Math.abs(Number(amount)) > 1000000000 || !date || date > getLocalDate()) return setError("Enter a valid amount and a date on or before today.");
    setSaving(true);setError("");
    try { const data = await financeService.saveOpening(Number(amount), date); toast.success(data.message); onSaved(data.openingBalance); } catch (err) { setError(err.response?.data?.message || "Could not save your opening balance."); } finally { setSaving(false); }
  }
  return <form onSubmit={save} className="rounded-2xl border border-brand-200 bg-brand-50/60 p-5 sm:p-6"><div className="flex items-start justify-between gap-3"><div className="flex gap-3"><span className="rounded-xl bg-surface p-3 text-brand-700 self-start"><Wallet size={22}/></span><div><h2 className="font-bold text-ink-900">{value ? "Edit opening balance" : "Set up your opening balance"}</h2><p className="mt-1 text-sm text-ink-600">Enter the money you had at the start of the selected day, before any transactions recorded that day. It is not counted as income.</p></div></div>{onCancel && <button type="button" className="p-1 text-ink-500" aria-label="Close opening balance form" onClick={onCancel}><X size={20}/></button>}</div><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-sm font-medium text-ink-700">Opening amount (₹)<input type="number" step="0.01" min="-1000000000" max="1000000000" required placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass + " mt-1.5"}/></label><label className="text-sm font-medium text-ink-700">Starting date<input type="date" required min="2000-01-01" max={getLocalDate()} value={date} onChange={(e) => setDate(e.target.value)} className={inputClass + " mt-1.5"}/></label></div><p className="mt-3 text-xs text-ink-500">Older transactions stay in your reports but are excluded from the opening-balance calculation. {value ? `Previously saved: ${formatCurrency(value.amount)}.` : ""}</p>{error && <p className="mt-2 text-sm text-danger-700" role="alert">{error}</p>}<div className="mt-4 flex gap-2"><button type="submit" className={primary} disabled={saving}>{saving ? "Saving…" : "Save opening balance"}</button>{onCancel && <button type="button" className={secondary} onClick={onCancel}>Cancel</button>}</div></form>;
}
