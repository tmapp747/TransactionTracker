import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { BalanceCard } from "@/components/balance/balance-card";
import { BalanceAdjustmentModal } from "@/components/balance/balance-adjustment-modal";
import { BalanceHistoryModal } from "@/components/balance/balance-history-modal";
import { BalanceAnalytics } from "@/components/balance/balance-analytics";
import { BalanceTransferModal } from "@/components/balance/balance-transfer-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Users, TrendingUp, TrendingDown, DollarSign, Settings, Send, BarChart3 } from "lucide-react";
import { User, UserBalance } from "@shared/schema";

export default function BalanceOverviewPage() {
  const { user: currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showAdjustmentModal, setShowAdjustmentModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [currentUserBalance, setCurrentUserBalance] = useState(0);

  // Check if user has admin privileges
  const isAdmin = currentUser?.role === "admin" || currentUser?.role === "loader" || currentUser?.role === "super_admin";

  // Fetch all users for admin view
  const { data: allUsers = [], isLoading: isUsersLoading } = useQuery<User[], Error>({
    queryKey: ["/api/users"],
    enabled: isAdmin,
  });

  // Get unique roles for filtering
  const availableRoles = Array.from(new Set(allUsers.map(user => user.role)));

  // Filter users based on search and role
  const filteredUsers = allUsers.filter(user => {
    const matchesSearch = user.fullname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.username.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === "all" || user.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  const handleAdjustBalance = (user: User, balance: number) => {
    setSelectedUser(user);
    setCurrentUserBalance(balance);
    setShowAdjustmentModal(true);
  };

  const handleViewHistory = (user: User) => {
    setSelectedUser(user);
    setShowHistoryModal(true);
  };

  // Calculate total statistics for admin overview
  const totalStats = {
    totalUsers: allUsers.length,
    activeUsers: allUsers.filter(user => user.isApproved).length,
    pendingUsers: allUsers.filter(user => !user.isApproved).length,
  };

  if (!isAdmin) {
    // Non-admin users see only their own balance
    return (
      <Layout title="My Balance">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">Account Balance</h1>
            <p className="text-muted-foreground">
              Manage your account balance and view transaction history
            </p>
          </div>

          <BalanceCard
            onViewHistory={() => setShowHistoryModal(true)}
          />

          <BalanceHistoryModal
            open={showHistoryModal}
            onOpenChange={setShowHistoryModal}
            userName={currentUser?.fullname}
          />
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Balance Management">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">Balance Management</h1>
            <p className="text-muted-foreground">
              Monitor and manage user balances across the platform
            </p>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">
                Registered users
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{totalStats.activeUsers}</div>
              <p className="text-xs text-muted-foreground">
                Approved accounts
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
              <TrendingDown className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{totalStats.pendingUsers}</div>
              <p className="text-xs text-muted-foreground">
                Awaiting approval
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Balance Controls</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Admin</div>
              <p className="text-xs text-muted-foreground">
                Full access granted
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="transfer">Transfer</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Personal Balance Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Your Balance
                </h2>
                <BalanceCard
                  showActions={true}
                  onViewHistory={() => setShowHistoryModal(true)}
                />
              </div>
              
              <div>
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Send className="h-5 w-5" />
                  Quick Actions
                </h2>
                <div className="space-y-3">
                  <Button 
                    onClick={() => setShowTransferModal(true)}
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Transfer Balance
                  </Button>
                  <Button 
                    onClick={() => setShowHistoryModal(true)}
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <BarChart3 className="h-4 w-4 mr-2" />
                    View History
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Balance Analytics
              </h2>
              <BalanceAnalytics />
            </div>
          </TabsContent>

          <TabsContent value="transfer" className="space-y-4">
            <div className="max-w-2xl">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Send className="h-5 w-5" />
                Balance Transfer
              </h2>
              <Card>
                <CardHeader>
                  <CardTitle>Transfer Balance to Other Users</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Transfer your balance to other approved users in the network. 
                    All transfers are recorded and both parties will be notified.
                  </p>
                  <Button onClick={() => setShowTransferModal(true)}>
                    <Send className="h-4 w-4 mr-2" />
                    Start Transfer
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users by name or username..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  {availableRoles.map(role => (
                    <SelectItem key={role} value={role}>
                      {role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* User Balance Grid */}
            {isUsersLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <div className="animate-pulse space-y-3">
                        <div className="flex justify-between items-center">
                          <div className="space-y-2">
                            <div className="h-4 bg-muted rounded w-24"></div>
                            <div className="h-3 bg-muted rounded w-20"></div>
                          </div>
                          <div className="h-6 bg-muted rounded w-16"></div>
                        </div>
                        <div className="h-8 bg-muted rounded w-32"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredUsers.map(user => (
                  <UserBalanceCard
                    key={user.id}
                    user={user}
                    onAdjustBalance={handleAdjustBalance}
                    onViewHistory={handleViewHistory}
                  />
                ))}
              </div>
            )}

            {filteredUsers.length === 0 && !isUsersLoading && (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-muted-foreground mb-2">No Users Found</h3>
                <p className="text-sm text-muted-foreground">
                  Try adjusting your search criteria or filters.
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Modals */}
        {selectedUser && (
          <>
            <BalanceAdjustmentModal
              open={showAdjustmentModal}
              onOpenChange={setShowAdjustmentModal}
              user={selectedUser}
              currentBalance={currentUserBalance}
            />
            <BalanceHistoryModal
              open={showHistoryModal}
              onOpenChange={setShowHistoryModal}
              userId={selectedUser.id}
              userName={selectedUser.fullname}
            />
          </>
        )}

        {!selectedUser && (
          <BalanceHistoryModal
            open={showHistoryModal}
            onOpenChange={setShowHistoryModal}
            userName={currentUser?.fullname}
          />
        )}
        {/* Modals */}
        {selectedUser && (
          <BalanceAdjustmentModal
            isOpen={showAdjustmentModal}
            onClose={() => setShowAdjustmentModal(false)}
            user={selectedUser}
            currentBalance={currentUserBalance}
          />
        )}

        <BalanceHistoryModal
          open={showHistoryModal}
          onOpenChange={setShowHistoryModal}
          userName={selectedUser?.fullname}
          userId={selectedUser?.id}
        />

        <BalanceTransferModal
          isOpen={showTransferModal}
          onClose={() => setShowTransferModal(false)}
        />
      </div>
    </Layout>
  );
}

// Individual user balance card component
function UserBalanceCard({ 
  user, 
  onAdjustBalance, 
  onViewHistory 
}: { 
  user: User;
  onAdjustBalance: (user: User, balance: number) => void;
  onViewHistory: (user: User) => void;
}) {
  const { data: balance } = useQuery<UserBalance, Error>({
    queryKey: ["/api/user-balance", { userId: user.id }],
  });

  const currentBalance = parseFloat(balance?.currentBalance || "0");

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-base">{user.fullname}</CardTitle>
            <p className="text-sm text-muted-foreground">@{user.username}</p>
          </div>
          <Badge variant="outline" className="capitalize">
            {user.role.replace('_', ' ')}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center p-3 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground mb-1">Current Balance</p>
          <p className="text-xl font-bold">{formatCurrency(currentBalance)}</p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onAdjustBalance(user, currentBalance)}
            className="flex-1"
          >
            <DollarSign className="h-4 w-4 mr-1" />
            Adjust
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewHistory(user)}
            className="flex-1"
          >
            History
          </Button>
        </div>

        {!user.isApproved && (
          <Badge variant="outline" className="w-full justify-center text-yellow-600 border-yellow-300">
            Pending Approval
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}