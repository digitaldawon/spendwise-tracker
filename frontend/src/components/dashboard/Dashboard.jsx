import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, ArrowUpRight, Wallet, Pencil, RefreshCw, CalendarDays, Eye, EyeOff } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import useFinance from "../../hooks/useFinance";
import { formatCurrency, formatDate, monthLabel } from "../../utils/formatters";
import { panel, primary, secondary, PageHeading, LoadingFinance, Metric, RecentTransactions } from "../finance/FinanceUI";
import { CashFlowChart, CategoriesChart } from "../finance/Charts";
import OpeningBalance from "../finance/OpeningBalance";
export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, refresh } = useFinance();
  const [editing, setEditing] = useState(false);
  const [hidden, setHidden] = useState(false);
  return <div className="space-y-5 sm:space-y-6">
    <PageHeading title={`Hello, ${user?.name?.trim().split(" ")[0] || "there"}`} description="Here is your personal finance overview." actions={<div className="flex items-center gap-2"><button onClick={refresh} className={secondary} aria-label="Refresh dashboard"><RefreshCw size={16}/><span className="hidden sm:inline">Refresh</span></button><Link to="/transactions?add=1" className={primary}><Plus size={19}/> Add transaction</Link></div>}/>
    {loading || error || !data ? <LoadingFinance error={error} onRetry={refresh}/> : <>
      <div className="grid gap-4 xl:grid-cols-[1.25fr_1fr]">
        <section className="relative isolate overflow-hidden rounded-2xl brand-hero text-on-brand p-5 sm:p-7 shadow-sm">
          <div className="pointer-events-none absolute -right-16 -top-28 size-72 rounded-full border-[28px] border-on-brand/5"/>
          <div className="pointer-events-none absolute -bottom-36 -right-8 size-72 rounded-full border-[25px] border-on-brand/5"/>
          <div className="flex items-center justify-between gap-3"><p className="flex items-center gap-2 text-sm font-medium text-on-brand-soft"><Wallet size={18} className="text-accent-300"/> Available balance</p><button className="rounded-lg p-2 bg-surface/10 hover:bg-surface/20" aria-label={hidden ? "Show balance" : "Hide balance"} onClick={() => setHidden((v) => !v)}>{hidden ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div>
          <p className="my-4 text-3xl font-bold tracking-tight break-words tabular-nums sm:text-4xl">{hidden ? "₹ ••••••" : formatCurrency(data.balance)}</p>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-on-brand-soft"><span className="flex items-center gap-1.5"><CalendarDays size={15}/> As of {formatDate(data.today + "T12:00:00+05:30")}</span><button className="flex items-center gap-1.5 rounded-lg border border-on-brand/25 px-3 py-2 text-on-brand hover:bg-surface/10" onClick={() => setEditing((v) => !v)}><Pencil size={14}/>{data.openingBalance ? "Edit opening balance" : "Set opening balance"}</button></div>
          <div className="mt-5 border-t border-on-brand/15 pt-4 flex flex-wrap items-center justify-between gap-2 text-xs"><span className="text-on-brand-soft">Opening balance{data.openingBalance && " · " + formatDate(data.openingBalance.date + "T12:00:00+05:30")}</span><strong>{hidden ? "••••" : data.openingBalance ? formatCurrency(data.openingBalance.amount) : "Not set"}</strong></div>
        </section>
        <div className="grid grid-cols-2 gap-3"><Metric label="Income this month" value={data.monthIncome} type="income"/><Metric label="Expenses this month" value={data.monthExpense} type="expense"/><Metric label="Today's spending" value={data.todayExpense} type="today"/><Metric label="Monthly net" value={data.monthNet} hint={monthLabel(data.month)}/></div>
      </div>
      {(editing || !data.openingBalance) && <OpeningBalance key={data.openingBalance?.date || "new"} value={data.openingBalance} onSaved={() => {setEditing(false);refresh();}} onCancel={data.openingBalance ? () => setEditing(false) : undefined}/>}
      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]"><CashFlowChart data={data.trend} subtitle={monthLabel(data.month)}/><CategoriesChart data={data.categoriesSummary} total={data.monthExpense}/></div>
      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]"><section className={panel}><div className="flex items-center justify-between gap-3 mb-2"><div><h2 className="font-bold text-ink-800">Recent transactions</h2><p className="mt-1 text-xs text-ink-500">Latest recorded activity</p></div><Link to="/transactions" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">View all <ArrowUpRight size={15}/></Link></div><RecentTransactions transactions={data.recent}/></section>
      <section className={panel}><div className="flex items-center justify-between gap-3"><h2 className="font-bold text-ink-800">Monthly budget</h2><Link to="/budgets" className="text-sm font-semibold text-brand-700 hover:underline">Manage</Link></div>{data.budget.limit > 0 ? <><p className="mt-5 text-2xl font-bold text-ink-900">{formatCurrency(data.monthExpense)}<span className="text-xs font-medium text-ink-500"> / {formatCurrency(data.budget.limit)}</span></p><div className="mt-4 h-3 overflow-hidden rounded-full bg-brand-50"><div className={"h-full rounded-full " + (data.monthExpense > data.budget.limit ? "bg-danger-600" : "bg-accent-600")} style={{width:Math.min(100,data.monthExpense/data.budget.limit*100)+"%"}}/></div><p className="mt-3 text-sm text-ink-500">{data.monthExpense > data.budget.limit ? formatCurrency(data.monthExpense-data.budget.limit)+" over budget" : formatCurrency(data.budget.limit-data.monthExpense)+" remaining"}</p></> : <div className="mt-4 rounded-xl bg-brand-50 p-4"><p className="text-sm text-ink-600">Set a spending limit to see how much of your monthly budget remains.</p><Link to="/budgets" className={primary+" mt-3"}>Set budget</Link></div>}</section></div>
    </>}
  </div>;
}
