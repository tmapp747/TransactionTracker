import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { 
  LayoutDashboard, 
  RefreshCcw, 
  Users, 
  CreditCard, 
  Percent, 
  BarChartBig, 
  UserCog, 
  Settings, 
  LogOut,
  Menu,
  X,
  Clock,
  Link as LinkIcon
} from "lucide-react";

export function Sidebar() {
  const [location] = useLocation();
  const { logoutMutation } = useAuth();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(!isMobile);
  
  useEffect(() => {
    if (isMobile) {
      setIsOpen(false);
    } else {
      setIsOpen(true);
    }
  }, [isMobile]);

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const closeSidebar = () => {
    if (isMobile) {
      setIsOpen(false);
    }
  };

  const { user } = useAuth();
  const isAdmin = user?.role === "loader" || user?.role === "super_admin";
  const isSuperAdmin = user?.role === "super_admin";

  const navItems = [
    { path: "/", label: "Dashboard", icon: <LayoutDashboard className="mr-3 h-5 w-5" /> },
    { path: "/transactions", label: "Transactions", icon: <RefreshCcw className="mr-3 h-5 w-5" /> },
    { path: "/users", label: "Users", icon: <Users className="mr-3 h-5 w-5" /> },
    { path: "/bank-accounts", label: "Bank Accounts", icon: <CreditCard className="mr-3 h-5 w-5" /> },
    { path: "/rebates", label: "Rebates", icon: <Percent className="mr-3 h-5 w-5" /> },
    { path: "/reports", label: "Reports", icon: <BarChartBig className="mr-3 h-5 w-5" /> },
    ...(isAdmin ? [{ path: "/admin-shifts", label: "Admin Shifts", icon: <Clock className="mr-3 h-5 w-5" /> }] : []),
    ...(isSuperAdmin ? [{ path: "/integrations", label: "Integrations", icon: <LinkIcon className="mr-3 h-5 w-5" /> }] : []),
  ];

  const settingsItems = [
    { path: "/profile", label: "Profile", icon: <UserCog className="mr-3 h-5 w-5" /> },
    { path: "/settings", label: "Settings", icon: <Settings className="mr-3 h-5 w-5" /> },
  ];

  return (
    <>
      {isMobile && (
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="md:hidden fixed top-4 left-4 z-50"
        >
          <Menu className="h-5 w-5" />
        </Button>
      )}
      
      <aside 
        className={`bg-white w-full md:w-64 md:min-h-screen shadow-md ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 fixed md:relative z-30 transition-transform duration-300 ease-in-out h-full overflow-y-auto`}
      >
        <div className="p-4 flex justify-between items-center border-b border-secondary-100">
          <div className="flex items-center space-x-2">
            <div className="bg-primary rounded-lg p-1.5">
              <CreditCard className="text-white h-5 w-5" />
            </div>
            <span className="font-semibold text-lg text-secondary-900">TMPay</span>
          </div>
          {isMobile && (
            <Button variant="ghost" size="icon" onClick={toggleSidebar}>
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>
        
        <div className="py-4">
          <div className="px-4 text-xs font-semibold text-secondary-400 uppercase tracking-wider mb-2">
            Main Menu
          </div>
          
          {navItems.map((item) => (
            <Link 
              key={item.path} 
              href={item.path}
              onClick={closeSidebar}
            >
              <a 
                className={`flex items-center px-4 py-3 ${
                  location === item.path
                    ? "text-secondary-900 bg-secondary-50 border-l-4 border-primary"
                    : "text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900 border-l-4 border-transparent"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </a>
            </Link>
          ))}
          
          <div className="px-4 mt-6 text-xs font-semibold text-secondary-400 uppercase tracking-wider mb-2">
            Settings
          </div>
          
          {settingsItems.map((item) => (
            <Link 
              key={item.path} 
              href={item.path}
              onClick={closeSidebar}
            >
              <a 
                className={`flex items-center px-4 py-3 ${
                  location === item.path
                    ? "text-secondary-900 bg-secondary-50 border-l-4 border-primary"
                    : "text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900 border-l-4 border-transparent"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </a>
            </Link>
          ))}
          
          <button
            onClick={handleLogout}
            className="flex items-center px-4 py-3 w-full text-left text-secondary-600 hover:bg-secondary-50 hover:text-destructive border-l-4 border-transparent"
          >
            <LogOut className="mr-3 h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
