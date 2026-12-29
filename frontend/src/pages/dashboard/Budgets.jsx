import { useState } from "react";
import toast from "react-hot-toast";
import { Plus, Trash2 } from "lucide-react";
import useFinance from "../../hooks/useFinance";
import { financeService } from "../../services/finance.service";
import { getLocalDate, formatCurrency, monthLabel } from "../../utils/formatters";
import { panel, primary, secondary, inputClass, PageHeading, MonthPicker, LoadingFinance } from "../../components/finance/FinanceUI";
function Progress({ spent, limit }) {
  const pct = limit > 0 ? spent / limit * 100 : 0;
  return <div className="mt-3"><div className="flex flex-wrap justify-between gap-1 text-xs font-medium text-ink-500"><span>{formatCurrency(spent)} spent</span><span>{limit ? Math.round(pct)+"%" : "No limit set"}</span></div><div className="mt-2 h-2 rounded-full bg-ink-100 overflow-hidden"><div className={"h-full rounded-full "+(pct>100?"bg-danger-600":"bg-accent-600")} style={{width:Math.min(100,pct)+"%"}}/></div>{limit>0 && <p className={"mt-2 text-xs "+(pct>100?"text-danger-700":"text-ink-500")}>{formatCurrency(Math.abs(limit-spent))} {pct>100?"over limit":"remaining"}</p>}</div>;
}
function BudgetEditor({ data, onSaved }) {
  const [limit,setLimit] = useState(String(data.budget.limit || ""));
  const [rows,setRows] = useState(data.budget.categories.map((row)=>({...row,limit:String(row.limit)})));
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState("");
  const expenses = Object.fromEntries(data.categoriesSummary.filter((r)=>r.type==="expense").map((r)=>[r.category,r.amount]));
  const available = data.categories.expense.filter((c)=>!rows.some((r)=>r.category===c));
  const validAmount = (value, allowZero=false) => /^\d+(\.\d{1,2})?$/.test(value.trim()) && Number(value)<=1000000000 && (allowZero?Number(value)>=0:Number(value)>0);
  async function save(e) {
    e.preventDefault();
    if ((limit!=="" && !validAmount(limit,true)) || rows.some((r)=>!r.category||!validAmount(r.limit)) || new Set(rows.map((r)=>r.category)).size!==rows.length) return setError("Enter valid non-negative limits and choose each category once.");
    setSaving(true);setError("");
    try { const result=await financeService.saveBudget(data.month,Number(limit||0),rows.map((r)=>({...r,limit:Number(r.limit)})));toast.success(result.message);onSaved(); } catch(err){setError(err.response?.data?.message||"Unable to save budget.");} finally{setSaving(false);}
  }
  return <form onSubmit={save} className="space-y-5"><div className="grid gap-5 xl:grid-cols-2">
    <section className={panel}><h2 className="font-bold text-ink-800">Overall spending limit</h2><p className="mt-1 text-sm text-ink-500">{monthLabel(data.month)} · actual expenses</p><p className="mt-5 text-3xl font-bold text-ink-900">{formatCurrency(data.monthExpense)}</p><Progress spent={data.monthExpense} limit={data.budget.limit}/><label className="mt-6 block text-sm font-semibold text-ink-700">Monthly limit (₹)<input type="number" min="0" step=".01" placeholder="No limit" value={limit} onChange={(e)=>setLimit(e.target.value)} className={inputClass+" mt-2"}/></label><p className="mt-2 text-xs text-ink-500">Leave blank or enter zero to remove the overall limit.</p></section>
    <section className={panel}><h2 className="font-bold text-ink-800">Category limits</h2><p className="mt-1 text-sm text-ink-500">Set individual limits for categories you want to track.</p><div className="mt-4 space-y-4">{!rows.length && <p className="rounded-xl bg-ink-50 p-4 text-sm text-ink-500">No category limits yet.</p>}{rows.map((row,i)=><div key={i} className="rounded-xl border border-ink-200 p-3"><div className="grid gap-2 grid-cols-[minmax(0,1fr)_minmax(0,105px)_auto]"><select aria-label="Expense category" className={inputClass} value={row.category} onChange={(e)=>setRows((old)=>old.map((r,n)=>n===i?{...r,category:e.target.value}:r))}>{[row.category,...available].filter(Boolean).map((c)=><option key={c}>{c}</option>)}</select><input aria-label="Category limit" className={inputClass} type="number" min=".01" step=".01" placeholder="₹ limit" value={row.limit} onChange={(e)=>setRows((old)=>old.map((r,n)=>n===i?{...r,limit:e.target.value}:r))}/><button aria-label="Remove category limit" type="button" className="p-2 text-danger-600 hover:bg-danger-50 rounded-lg" onClick={()=>setRows((old)=>old.filter((_,n)=>n!==i))}><Trash2 size={17}/></button></div><Progress spent={expenses[row.category]||0} limit={data.budget.categories.find((r)=>r.category===row.category)?.limit||0}/></div>)}</div><button type="button" disabled={!available.length} className={secondary+" mt-4"} onClick={()=>setRows((old)=>[...old,{category:available[0],limit:""}])}><Plus size={17}/> Add category limit</button></section></div>
    {error&&<p role="alert" className="text-sm text-danger-700">{error}</p>}<button type="submit" className={primary} disabled={saving}>{saving?"Saving…":"Save budgets"}</button>
  </form>;
}
export default function Budgets() {
  const [month,setMonth]=useState(getLocalDate().slice(0,7));const {data,loading,error,refresh}=useFinance(month);
  return <div className="space-y-5"><PageHeading title="Budgets" description="Set spending limits and see your actual progress." actions={<MonthPicker value={month} onChange={setMonth}/>}/>{loading||error||!data?<LoadingFinance error={error} onRetry={refresh}/>:<BudgetEditor key={month} data={data} onSaved={refresh}/>}</div>;
}
