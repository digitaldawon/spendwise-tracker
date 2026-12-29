import { Outlet } from "react-router-dom";
import { Wallet, ReceiptText, ChartNoAxesCombined } from "lucide-react";
import Logo from "../ui/Logo";
export default function AuthLayout(){
  return <div className="min-h-screen bg-surface lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"><section className="hidden lg:flex relative isolate overflow-hidden flex-col justify-between brand-hero min-h-screen p-12 xl:p-16 text-on-brand">
    <div className="absolute rounded-full -right-40 -top-28 size-[480px] border-[40px] border-on-brand/5 pointer-events-none"/>
    <div className="rounded-2xl bg-surface self-start px-4 py-2 shadow-sm"><Logo className="!w-40"/></div>
    <div className="relative max-w-lg space-y-8"><div><h1 className="text-4xl xl:text-5xl font-bold tracking-tight leading-tight">Every rupee.<br/>A clearer picture.</h1><p className="mt-5 text-base text-on-brand-soft/90">Track what comes in, what goes out and what you have left, all in one personal finance workspace.</p></div><div className="space-y-3">{[[Wallet,"Know your available balance"],[ReceiptText,"Record income and expenses"],[ChartNoAxesCombined,"Review spending and budgets"]].map(([Icon,label])=><div key={label} className="flex items-center gap-3 rounded-xl bg-surface/10 border border-on-brand/10 p-4"><Icon size={22} className="text-accent-300"/><span className="text-sm font-medium">{label}</span></div>)}</div></div>
    <p className="text-xs text-on-brand-soft/75">© {new Date().getFullYear()} Dawon SpendWise</p></section>
    <section className="min-h-screen flex flex-col items-center justify-center px-5 py-10 sm:px-10"><div className="mb-8 lg:hidden"><Logo className="!w-40"/></div><div className="w-full max-w-md"><Outlet/></div></section></div>;
}
