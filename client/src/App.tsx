import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import ErrorBoundary from "@/components/error-boundary";
import { Preloader } from "@/components/preloader/preloader";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import DashboardPage from "@/pages/dashboard-page";
import TransactionsPage from "@/pages/transactions-page";
import UsersPage from "@/pages/users-page";
import UserApprovalPage from "@/pages/user-approval-page";
import BankAccountsPage from "@/pages/bank-accounts-page";
import RebatesPage from "@/pages/rebates-page";
import ReportsPage from "@/pages/reports-page";
import ProfilePage from "@/pages/profile-page";
import SettingsPage from "@/pages/settings-page";
import AdminShiftsPage from "@/pages/admin-shifts-page";
import IntegrationsPage from "@/pages/integrations-page";
import RebateAnalyticsPage from "@/pages/rebate-analytics-page";
import BalanceOverviewPage from "@/pages/balance-overview-page";
import CountryManagerDashboard from "@/pages/country-manager-dashboard";
import RegionalManagerDashboard from "@/pages/regional-manager-dashboard";
import CityManagerDashboard from "@/pages/city-manager-dashboard";
import AreaManagerDashboard from "@/pages/area-manager-dashboard";
import AgentDashboard from "@/pages/agent-dashboard";
import PlayerDashboard from "@/pages/player-dashboard";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/lib/protected-route";
import { InstallPrompt } from "@/components/install-prompt";

function Router() {
  const { user } = useAuth();
  const role = user?.role;
  const [preloaderComplete, setPreloaderComplete] = useState(false);

  // Show preloader on every page load for demo purposes
  useEffect(() => {
    // Always show preloader initially, regardless of session storage
    setPreloaderComplete(false);
  }, []);

  const handlePreloaderComplete = () => {
    setPreloaderComplete(true);
  };

  // Show preloader if not completed
  if (!preloaderComplete) {
    return <Preloader onComplete={handlePreloaderComplete} />;
  }

  // Role-specific dashboard for the home route
  const HomeDashboard = () => {
    switch(role) {
      case "country_manager":
        return <CountryManagerDashboard />;
      case "regional_manager":
        return <RegionalManagerDashboard />;
      case "city_manager":
        return <CityManagerDashboard />;
      case "area_manager":
        return <AreaManagerDashboard />;
      case "agent":
        return <AgentDashboard />;
      case "player":
        return <PlayerDashboard />;
      case "super_admin":
      case "loader":
      default:
        return <DashboardPage />;
    }
  };

  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <ProtectedRoute path="/" component={HomeDashboard} />
      <ProtectedRoute path="/transactions" component={TransactionsPage} />
      <ProtectedRoute path="/users" component={UsersPage} />
      <ProtectedRoute path="/user-approval" component={UserApprovalPage} />
      <ProtectedRoute path="/bank-accounts" component={BankAccountsPage} />
      <ProtectedRoute path="/rebates" component={RebatesPage} />
      <ProtectedRoute path="/rebate-analytics" component={RebateAnalyticsPage} />
      <ProtectedRoute path="/reports" component={ReportsPage} />
      <ProtectedRoute path="/admin-shifts" component={AdminShiftsPage} />
      <ProtectedRoute path="/integrations" component={IntegrationsPage} />
      <ProtectedRoute path="/balance" component={BalanceOverviewPage} />
      <ProtectedRoute path="/profile" component={ProfilePage} />
      <ProtectedRoute path="/settings" component={SettingsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ThemeProvider defaultTheme="dark" storageKey="tmpay-theme">
            <TooltipProvider>
              <Toaster />
              <Router />
              <InstallPrompt />
            </TooltipProvider>
          </ThemeProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
