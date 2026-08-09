import { ReactNode, useState, createContext, useContext } from "react";
import { AppSidebar } from "./AppSidebar";
import { AppHeader } from "./AppHeader";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
  children: ReactNode;
}

interface SidebarContextType {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export const useSidebarContext = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebarContext must be used within AppLayout");
  }
  return context;
};

// Persist collapsed state globally across page navigations (remounts of AppLayout)
let globalCollapsedState = true;

export function AppLayout({ children }: AppLayoutProps) {
  const [collapsed, setCollapsedState] = useState(globalCollapsedState);

  const setCollapsed = (val: boolean) => {
    globalCollapsedState = val;
    setCollapsedState(val);
  };

  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed }}>
      <div className="min-h-screen w-full bg-background">
        <AppSidebar />
        <div className={cn(
          "flex flex-col min-h-screen transition-all duration-300",
          collapsed ? "ml-16" : "ml-64"
        )}>
          <AppHeader />
          <main className="flex-1 overflow-auto scrollbar-hide p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarContext.Provider>
  );
}
