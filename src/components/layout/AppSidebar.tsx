import { useState, useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  Upload,
  FolderOpen,
  CheckSquare,
  Settings,
  FileText,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Library,
  Receipt,
  Users,
  GitBranch,
  LogOut,
  Activity,
  Database,
  ScrollText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useAuth } from "@/contexts/AuthContext";
import { useSidebarContext } from "./AppLayout";
import { siteConfig } from "@/config/siteConfig";
import { fetchCollections, Collection } from "@/api/collectionApi";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Search,
  Upload,
  FolderOpen,
  FileText,
  CheckSquare,
  Receipt,
  Users,
  GitBranch,
  Settings,
  Activity,
  Database,
  ScrollText,
};

export function AppSidebar() {
  const { collapsed, setCollapsed } = useSidebarContext();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [collectionsOpen, setCollectionsOpen] = useState(true);
  const location = useLocation();
  const { isAdmin, logout, isAuthenticated } = useAuth();
  const activeScope = new URLSearchParams(location.search).get("scope");
  const previousScopeRef = useRef<string | null>(activeScope);

  // Scroll indicators state
  const [showTopIndicator, setShowTopIndicator] = useState(false);
  const [showBottomIndicator, setShowBottomIndicator] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  const handleScroll = () => {
    if (navRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = navRef.current;
      setShowTopIndicator(scrollTop > 5);
      setShowBottomIndicator(scrollTop + clientHeight < scrollHeight - 5);
    }
  };

  useEffect(() => {
    // Check initial scroll state
    handleScroll();
    
    const navElement = navRef.current;
    if (navElement) {
      navElement.addEventListener("scroll", handleScroll);
      window.addEventListener("resize", handleScroll);
    }

    return () => {
      if (navElement) {
        navElement.removeEventListener("scroll", handleScroll);
      }
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  // Re-check scroll state when contents change
  useEffect(() => {
    const timer = setTimeout(handleScroll, 150);
    return () => clearTimeout(timer);
  }, [collections, collectionsOpen, collapsed, location]);

  useEffect(() => {
    if (isAuthenticated) {
      loadCollections();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (activeScope && activeScope !== previousScopeRef.current) {
      setCollectionsOpen(true);
    }
    previousScopeRef.current = activeScope;
  }, [activeScope]);

  const loadCollections = async () => {
    try {
      const result = await fetchCollections(0, 100);
      console.log("Fetched collections for sidebar:", result.collections);
      setCollections(result.collections);
    } catch (error) {
      console.error("Failed to load collections for sidebar:", error);
      setCollections([]);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  const handleMouseEnter = () => {
    setCollapsed(false);
  };

  const handleMouseLeave = () => {
    setCollapsed(true);
  };

  const mainNavigation = siteConfig.navigation.main.map((item) => ({
    ...item,
    Icon: iconMap[item.icon] || FileText,
  }));

  const adminNavigation = siteConfig.navigation.admin.map((item) => ({
    ...item,
    Icon: iconMap[item.icon] || FileText,
  }));

  const bottomNavigation = siteConfig.navigation.bottom.map((item) => ({
    ...item,
    Icon: iconMap[item.icon] || Settings,
  }));

  return (
    <aside
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out fixed left-0 top-0 h-screen z-40",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border flex-shrink-0">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Library className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-sidebar-foreground">{siteConfig.name}</span>
          </div>
        )}
        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            title="Expand sidebar"
            className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center mx-auto hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Library className="w-5 h-5 text-primary-foreground" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="relative flex-1 flex flex-col overflow-hidden">
        {showTopIndicator && !collapsed && (
          <div className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-sidebar to-transparent pointer-events-none z-10 flex justify-center items-start pt-1">
            <ChevronUp className="w-4 h-4 text-sidebar-foreground/80 animate-bounce" />
          </div>
        )}

        <nav
          ref={navRef}
          onScroll={handleScroll}
          className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-hide"
        >
          {/* Main Navigation */}
          {mainNavigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <NavLink
                key={item.name}
                to={item.href}
                title={collapsed ? item.name : undefined}
                className={cn(
                  "sidebar-item",
                  isActive && "sidebar-item-active"
                )}
              >
                <item.Icon className={cn("w-5 h-5 flex-shrink-0", isActive && "text-sidebar-primary")} />
                {!collapsed && <span>{item.name}</span>}
              </NavLink>
            );
          })}

          {/* Collections Section */}
          {!collapsed && collections.length > 0 && (
            <Collapsible
              open={collectionsOpen}
              onOpenChange={setCollectionsOpen}
              className="pt-4"
            >
              <CollapsibleTrigger asChild>
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/50 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
                  aria-label={
                    collectionsOpen ? "Collapse collections" : "Expand collections"
                  }
                >
                  <span>Collections</span>
                  <ChevronRight
                    className={cn(
                      "h-4 w-4 transition-transform",
                      collectionsOpen && "rotate-90"
                    )}
                  />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="mt-1 space-y-1 overflow-hidden">
                  {collections.map((col) => (
                    <NavLink
                      key={col.id || col.uuid}
                      to={`/search?scope=${col.id || col.uuid}`}
                      className={cn(
                        "sidebar-item text-sm py-2",
                        location.pathname === "/search" &&
                          activeScope === (col.id || col.uuid) &&
                          "sidebar-item-active"
                      )}
                    >
                      <span className="truncate">{col.name}</span>
                    </NavLink>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          )}

          {/* Admin Section */}
          {isAdmin && !collapsed && (
            <div className="pt-4">
              <div className="px-3 py-2 text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider">
                Admin
              </div>
              {adminNavigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    title={collapsed ? item.name : undefined}
                    className={cn(
                      "sidebar-item",
                      isActive && "sidebar-item-active"
                    )}
                  >
                    <item.Icon className={cn("w-5 h-5 flex-shrink-0", isActive && "text-sidebar-primary")} />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </div>
          )}
        </nav>

        {showBottomIndicator && !collapsed && (
          <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-sidebar to-transparent pointer-events-none z-10 flex justify-center items-end pb-1">
            <ChevronDown className="w-4 h-4 text-sidebar-foreground animate-bounce" />
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="px-3 py-4 border-t border-sidebar-border space-y-1 flex-shrink-0">
        {bottomNavigation.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <NavLink
              key={item.name}
              to={item.href}
              title={collapsed ? item.name : undefined}
              className={cn(
                "sidebar-item",
                isActive && "sidebar-item-active"
              )}
            >
              <item.Icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{item.name}</span>}
            </NavLink>
          );
        })}

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
          className="sidebar-item w-full text-destructive/80 hover:text-destructive hover:bg-destructive/10"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>

        {/* Collapse Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className="w-full justify-center text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent mt-2"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4 mr-2" />
              <span>Collapse</span>
            </>
          )}
        </Button>
      </div>
    </aside>
  );
}
