import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import MobileNavigation from "./MobileNavigation";
export default function DashboardLayout() {
  return <div className="min-h-screen bg-canvas text-ink-900"><Sidebar/><div className="min-h-screen lg:ml-60"><Header/><main className="mx-auto w-full max-w-[1500px] px-4 pt-5 pb-24 sm:px-6 lg:px-8 lg:pb-8"><Outlet/></main></div><MobileNavigation/></div>;
}
