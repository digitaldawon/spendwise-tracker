import { useState } from "react";
import { Plus, Tag } from "lucide-react";
import toast from "react-hot-toast";
import useFinance from "../../hooks/useFinance";
import { financeService } from "../../services/finance.service";
import { formatCurrency } from "../../utils/formatters";
import { panel, primary, inputClass, PageHeading, LoadingFinance } from "../../components/finance/FinanceUI";
export default function Categories() {
  const {data,loading,error,refresh}=useFinance();const [name,setName]=useState("");const [type,setType]=useState("expense");const [saving,setSaving]=useState(false);const [formError,setFormError]=useState("");
  async function add(e){e.preventDefault();if (!name.trim())return setFormError("Enter a category name.");setSaving(true);setFormError("");try{const result=await financeService.addCategory(type,name.trim());toast.success(result.message);setName("");refresh();}catch(err){setFormError(err.response?.data?.message||"Could not add category.");}finally{setSaving(false);}}
  return <div className="space-y-5"><PageHeading title="Categories" description="Organise your transactions with built-in and personal categories."/>
    {loading||error||!data?<LoadingFinance error={error} onRetry={refresh}/>:<>
      <section className={panel}><h2 className="font-bold text-ink-800">Create a category</h2><form onSubmit={add} className="mt-4 flex flex-wrap items-end gap-3"><label className="text-sm font-medium text-ink-700 flex-1 min-w-[180px]">Name<input required maxLength={60} placeholder="e.g. Pet care" value={name} onChange={(e)=>setName(e.target.value)} className={inputClass+" mt-1.5"}/></label><label className="text-sm font-medium text-ink-700 min-w-[130px]">Type<select value={type} onChange={(e)=>setType(e.target.value)} className={inputClass+" mt-1.5"}><option value="expense">Expense</option><option value="income">Income</option></select></label><button type="submit" className={primary} disabled={saving}><Plus size={18}/>{saving?"Adding…":"Add category"}</button></form>{formError&&<p role="alert" className="mt-2 text-sm text-danger-700">{formError}</p>}</section>
      <div className="grid gap-5 xl:grid-cols-2">{["expense","income"].map((kind)=><section key={kind} className={panel}><div className="flex justify-between items-center"><h2 className="capitalize font-bold text-ink-800">{kind} categories</h2><span className="text-xs text-ink-500">{data.categories[kind].length} categories</span></div><div className="mt-3 divide-y divide-ink-100">{data.categories[kind].map((category)=>{const row=data.categoriesSummary.find((r)=>r.type===kind&&r.category===category);return <div key={category} className="flex gap-3 items-center py-3"><span className={"shrink-0 rounded-xl p-2 "+(kind==="income"?"bg-income-50 text-income-700":"bg-danger-50 text-danger-700")}><Tag size={17}/></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-ink-800 break-words">{category}</p><p className="text-xs text-ink-500">{data.customCategories[kind].includes(category)?"Custom":"Built-in"}</p></div><div className="text-right"><p className="text-sm font-semibold text-ink-800">{formatCurrency(row?.amount||0)}</p><p className="text-xs text-ink-500">This month · {row?.count||0} entries</p></div></div>;})}</div></section>)}</div>
    </>}
  </div>;
}
