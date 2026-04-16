import { Outlet } from "react-router-dom";
import { SidebarProvider, useSidebar } from "../context/SidebarContext";
import AppHeader from "./AppHeader";
import AppSidebar from "./AppSidebar";
import Backdrop from "./Backdrop";

function LayoutContent() {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const isWideSidebar = isExpanded || isHovered;

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gray-100 dark:bg-gray-950">
      <AppSidebar />
      <Backdrop />
      <div
        className={`min-w-0 transition-all duration-300 ease-in-out ${
          isWideSidebar
            ? "lg:ml-[290px] lg:w-[calc(100%-290px)]"
            : "lg:ml-[90px] lg:w-[calc(100%-90px)]"
        } ${isMobileOpen ? "ml-0 w-full" : "w-full"}`}
      >
        <AppHeader />
        <div className="p-4 mx-auto max-w-screen-2xl md:p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default function AppLayout() {
  return (
    <SidebarProvider>
      <LayoutContent />
    </SidebarProvider>
  );
}
