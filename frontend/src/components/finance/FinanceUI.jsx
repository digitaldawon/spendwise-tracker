import { RefreshCw, AlertCircle, ReceiptText, ArrowDownLeft, ArrowUpRight, CalendarDays, Wallet, ChevronLeft, ChevronRight } from "lucide-react";
import { formatCurrency, getLocalDate, formatDate } from "../../utils/formatters";
export const panel = "finance-panel";
export const primary = "btn-primary";
export const secondary = "btn-secondary";
export const inputClass = "field-input";
export function PageHeading({ title, description, actions }) {
  return <div className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-2xl font-bold tracking-tight text-ink-900 sm:text-[30px]">{title}</h1>{description && <p className="mt-1 text-sm text-ink-500">{description}</p>}</div>{actions}</div>;
}
export function LoadingFinance({ error, onRetry }) {
  if (error) return <div className={panel + " flex flex-col items-center gap-3 py-14 text-center"} role="alert"><AlertCircle className="text-brand-700" size={30}/><h2 className="font-bold">Unable to load finance data</h2><p className="text-sm text-ink-500">{error}</p><button className={secondary} onClick={onRetry}><RefreshCw size={16}/> Try again</button></div>;
  return <div className="space-y-4 animate-pulse" role="status" aria-label="Loading finance data"><div className="h-48 rounded-2xl bg-brand-100"/><div className="grid gap-4 sm:grid-cols-3">{[1,2,3].map((n) => <div key={n} className="h-28 rounded-2xl bg-surface border border-ink-100"/>)}</div><div className="h-72 rounded-2xl bg-surface border border-ink-100"/></div>;
}
export function Empty({ title = "No transactions for this period", description = "Add income or expenses to see your actual activity." }) {
  return <div className="flex min-h-44 flex-col items-center justify-center gap-2 px-4 text-center"><div className="rounded-full bg-brand-50 p-3 text-brand-600"><ReceiptText size={24}/></div><p className="text-sm font-semibold text-ink-700">{title}</p>{description && <p className="text-sm text-ink-500 max-w-xs">{description}</p>}</div>;
}
export function MonthPicker({ value, onChange }) {
  const max = getLocalDate().slice(0, 7);
  const step = (by) => {
    const d = new Date(value + "-01T00:00:00Z");
    d.setUTCMonth(d.getUTCMonth() + by);
    onChange(d.toISOString().slice(0, 7));
  };
  return <div className="inline-flex max-w-full items-center gap-1 rounded-xl border border-ink-200 bg-surface p-1"><button className="rounded-lg p-2 text-ink-600 hover:bg-brand-50 disabled:opacity-30" disabled={value <= "2000-01"} onClick={() => step(-1)} aria-label="Previous month"><ChevronLeft size={17}/></button><div className="flex items-center gap-2 text-sm font-medium px-1"><CalendarDays size={16} className="text-brand-600"/><input aria-label="Report month" type="month" value={value} min="2000-01" max={max} onChange={(e) => { if (e.target.value && e.target.value <= max && e.target.value >= "2000-01") onChange(e.target.value); }} className="max-w-[145px] outline-none bg-transparent text-ink-800"/></div><button className="rounded-lg p-2 text-ink-600 hover:bg-brand-50 disabled:opacity-30" disabled={value >= max} onClick={() => step(1)} aria-label="Next month"><ChevronRight size={17}/></button></div>;
}
export function Metric({ label, value, type = "balance", hint }) {
  const styles = { income: [ArrowDownLeft, "bg-income-50 text-income-700"], expense: [ArrowUpRight, "bg-danger-50 text-danger-700"], today: [CalendarDays, "bg-gold-50 text-gold-700"], balance: [Wallet, "bg-brand-50 text-brand-700"] };
  const [Icon, color] = styles[type] || styles.balance;
  return <div className={panel + " !p-4 sm:!p-5"}><div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-ink-500 sm:text-sm">{label}</p><div className={"shrink-0 rounded-xl p-2.5 " + color}><Icon size={19}/></div></div><p className="mt-3 break-words text-xl font-bold tracking-tight text-ink-900 tabular-nums sm:text-2xl">{formatCurrency(value)}</p>{hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}</div>;
}
export function RecentTransactions({ transactions }) {
  if (!transactions.length) return <Empty title="No transactions yet" description="Record your first transaction to start building your history."/>;
  return <div className="divide-y divide-ink-100">{transactions.map((item) => { const income = item.type === "income"; const Icon = income ? ArrowDownLeft : ArrowUpRight; return <div key={item.id} className="flex items-center gap-3 py-3.5"><span className={"p-2.5 rounded-xl shrink-0 " + (income ? "text-income-700 bg-income-50" : "text-danger-700 bg-danger-50")}><Icon size={19}/></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-ink-800">{item.title}</p><p className="truncate text-xs text-ink-500">{item.category} · {formatDate(item.date)}</p></div><span className={"text-right text-sm font-semibold tabular-nums " + (income ? "text-income-700" : "text-danger-700")}>{income ? "+" : "−"}{formatCurrency(item.amount)}</span></div>; })}</div>;
}
