import { NavLink, Link } from "react-router-dom";
import Logo from "../ui/Logo";
import { navigation } from "../../constants/navigation";
import LogoutButton from "../ui/LogoutButton";
export default function Sidebar() {
  return <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-line bg-surface lg:flex">
    <Link to="/dashboard" className="flex items-center justify-center h-32 border-b border-ink-100"><Logo className="!w-[128px]"/></Link>
    <nav aria-label="Main navigation" className="flex-1 overflow-auto px-3 py-6 space-y-1.5">{navigation.map(({path,label,icon:Icon})=><NavLink to={path} key={path} className={({isActive})=>"relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition "+(isActive?"bg-brand-50 text-brand-700 font-semibold":"text-ink-600 hover:bg-ink-50 hover:text-ink-900")}>{({isActive})=><>{isActive&&<span className="absolute left-0 h-6 w-[3px] rounded-r-full bg-brand-700"/>}<Icon size={19}/>{label}</>}</NavLink>)}</nav>
    <div className="p-4 border-t border-ink-100"><LogoutButton/></div>
  </aside>;
}
