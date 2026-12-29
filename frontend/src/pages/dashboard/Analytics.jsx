import { useState } from "react";
import useFinance from "../../hooks/useFinance";
import { getLocalDate, formatCurrency, monthLabel } from "../../utils/formatters";
import { panel, PageHeading, MonthPicker, LoadingFinance, Metric, Empty } from "../../components/finance/FinanceUI";
import { CashFlowChart, CategoriesChart } from "../../components/finance/Charts";
export default function Analytics() {
  const [month,setMonth] = useState(getLocalDate().slice(0,7));
  const {data, loading, error, refresh} = useFinance(month);
  return <div className="space-y-5"><PageHeading title="Analytics" description="Understand your income, expenses and daily cash flow." actions={<MonthPicker value={month} onChange={setMonth}/>}/>
    {loading || error || !data ? <LoadingFinance error={error} onRetry={refresh}/> : <>
      <div className="grid gap-3 grid-cols-2 xl:grid-cols-4"><Metric label="Income" type="income" value={data.monthIncome}/><Metric label="Expenses" type="expense" value={data.monthExpense}/><Metric label="Net cash flow" value={data.monthNet}/><div className={panel}><p className="text-sm font-medium text-ink-500">Transactions</p><p className="mt-3 text-3xl font-bold">{data.monthCount}</p><p className="mt-1 text-xs text-ink-500">{monthLabel(month)}</p></div></div>
      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]"><CashFlowChart data={data.trend} subtitle={monthLabel(month)}/><CategoriesChart data={data.categoriesSummary} total={data.monthExpense}/></div>
      <section className={panel}><h2 className="font-bold text-ink-800">Category breakdown</h2><p className="mt-1 text-xs text-ink-500">Actual recorded income and expenses in {monthLabel(month)}</p>{!data.categoriesSummary.length ? <Empty/> : <div className="overflow-x-auto mt-4"><table className="w-full min-w-[460px] text-sm text-left"><thead className="bg-ink-50 text-xs text-ink-500"><tr><th className="p-3">Category</th><th className="p-3">Type</th><th className="p-3 text-right">Entries</th><th className="p-3 text-right">Total</th></tr></thead><tbody className="divide-y divide-ink-100">{data.categoriesSummary.map((row)=><tr key={row.type+row.category}><td className="p-3 font-medium">{row.category}</td><td className={"p-3 capitalize "+(row.type==="income"?"text-income-700":"text-danger-700")}>{row.type}</td><td className="p-3 text-right">{row.count}</td><td className="p-3 text-right font-semibold">{formatCurrency(row.amount)}</td></tr>)}</tbody></table></div>}</section>
    </>}
  </div>;
}
