import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { usePendingApprovals } from "@/hooks/use-pending-approvals";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/ui/logo";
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
  Link as LinkIcon,
  UserCheck,
  PieChart,
  Wallet
} from "lucide-react";

export function Sidebar() {
  const [location] = useLocation();
  const { logoutMutation } = useAuth();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(!isMobile);
  const { pendingCount } = usePendingApprovals();
  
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
    { path: "/balance", label: "Balance", icon: <Wallet className="mr-3 h-5 w-5" /> },
    { path: "/users", label: "Users", icon: <Users className="mr-3 h-5 w-5" /> },
    { path: "/bank-accounts", label: "Bank Accounts", icon: <CreditCard className="mr-3 h-5 w-5" /> },
    { path: "/rebates", label: "Rebates", icon: <Percent className="mr-3 h-5 w-5" /> },
    { path: "/rebate-analytics", label: "Rebate Analytics", icon: <PieChart className="mr-3 h-5 w-5" /> },
    { path: "/reports", label: "Reports", icon: <BarChartBig className="mr-3 h-5 w-5" /> },
    ...(isAdmin ? [
      { path: "/admin-shifts", label: "Admin Shifts", icon: <Clock className="mr-3 h-5 w-5" /> },
      { path: "/user-approval", label: "User Approval", icon: <UserCheck className="mr-3 h-5 w-5" /> }
    ] : []),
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
          className="md:hidden fixed top-4 left-4 z-[9999] glass-card hover:shadow-neon-blue text-white"
        >
          <Menu className="h-5 w-5" />
        </Button>
      )}
      
      {/* Mobile backdrop overlay */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9997]"
          onClick={closeSidebar}
        />
      )}
      
      <aside 
        className={`glass-sidebar w-full md:w-64 md:min-h-screen ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 fixed md:relative z-[9998] transition-transform duration-300 ease-in-out h-full overflow-y-auto`}
      >
        <div className="p-4 flex justify-between items-center border-b border-white/20">
          <div className="flex items-center space-x-3">
            <Logo height={40} width={120} />
          </div>
          {isMobile && (
            <Button variant="ghost" size="icon" onClick={toggleSidebar} className="glass-card hover:shadow-neon-red">
              <X className="h-5 w-5 text-red-400" />
            </Button>
          )}
        </div>
        
        <div className="py-4">
          <div className="px-4 text-xs font-semibold text-yellow-300 uppercase tracking-wider mb-2">
            Main Menu
          </div>
          
          {navItems.map((item) => (
            <div
              key={item.path}
              onClick={() => {
                closeSidebar();
                window.location.href = item.path;
              }}
              className={`flex items-center px-4 py-3 mx-2 rounded-lg cursor-pointer transition-all duration-300 ${
                location === item.path
                  ? "glass-card shadow-neon-blue text-white"
                  : "text-yellow-300 hover:glass-card hover:shadow-neon-green hover:text-white"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              
              {/* Show badge for pending user approvals */}
              {item.path === "/user-approval" && pendingCount > 0 && (
                <Badge variant="destructive" className="ml-auto bg-red-500 text-white shadow-neon-red">
                  {pendingCount}
                </Badge>
              )}
            </div>
          ))}
          
          <div className="px-4 mt-6 text-xs font-semibold text-yellow-300 uppercase tracking-wider mb-2">
            Settings
          </div>
          
          {settingsItems.map((item) => (
            <div
              key={item.path}
              onClick={() => {
                closeSidebar();
                window.location.href = item.path;
              }}
              className={`flex items-center px-4 py-3 mx-2 rounded-lg cursor-pointer transition-all duration-300 ${
                location === item.path
                  ? "glass-card shadow-neon-blue text-white"
                  : "text-yellow-300 hover:glass-card hover:shadow-neon-green hover:text-white"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </div>
          ))}
          
          <button
            onClick={handleLogout}
            className="flex items-center px-4 py-3 mx-2 rounded-lg w-full text-left text-red-400 hover:glass-card hover:shadow-neon-red hover:text-white transition-all duration-300"
          >
            <LogOut className="mr-3 h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
