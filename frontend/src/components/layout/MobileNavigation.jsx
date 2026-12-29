import { NavLink } from "react-router-dom";
import { navigation } from "../../constants/navigation";
const names={Dashboard:"Home",Transactions:"Activity",Analytics:"Reports",Budgets:"Budget",Categories:"Categories",Settings:"Settings"};
export default function MobileNavigation(){
  return <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface px-1 pb-[env(safe-area-inset-bottom)] lg:hidden"><div className="grid h-16 grid-cols-7">{navigation.map(({label,path,icon:Icon})=><NavLink key={path} to={path} className={({isActive})=>"flex min-w-0 flex-col items-center justify-center gap-1 text-[10px] font-medium "+(isActive?"text-brand-700":"text-ink-500")}>{({isActive})=><><div className={"rounded-lg px-2.5 py-1 "+(isActive?"bg-brand-50":"")}><Icon size={18}/></div><span className="truncate max-w-full">{names[label]||label}</span></>}</NavLink>)}</div></nav>;
}
