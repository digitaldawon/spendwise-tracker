import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import MobileQuickNavigation from "./MobileQuickNavigation";
import DailyQuote from "./DailyQuote";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-canvas text-ink-900">

      <Sidebar />

      <div className="min-h-screen lg:ml-60">

        <Header />
        <DailyQuote />
      <MobileQuickNavigation />
        <main className="dashboard-main mx-auto w-full max-w-[1500px] px-4 pb-8 pt-5 sm:px-6 lg:px-8">
          <Outlet />
        </main>

      </div>
<MobileQuickNavigation />
    </div>
  );
}
