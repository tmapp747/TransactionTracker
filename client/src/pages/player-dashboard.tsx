import { useState, useEffect } from "react";
import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Logo } from "@/components/ui/logo";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogClose
} from "@/components/ui/dialog";
import { 
  ArrowRight, 
  Copy, 
  CircleDollarSign, 
  RefreshCw, 
  CreditCard, 
  Plus, 
  Clock, 
  Upload, 
  Download, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  FileText, 
  BellRing, 
  History, 
  Settings, 
  Home,
  User,
  Wallet,
  PhoneCall,
  HelpCircle,
  LogOut,
  Share2,
  DollarSign,
  Gift,
  Zap
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Redirect, useLocation } from "wouter";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Placeholder data
interface TransactionItem {
  id: number;
  type: 'deposit' | 'withdrawal';
  amount: number;
  status: 'pending' | 'completed' | 'rejected';
  date: string;
  time: string;
  method: string;
}

const recentTransactionsData: TransactionItem[] = [
  { 
    id: 5001, 
    type: "deposit", 
    amount: 25000, 
    status: "completed", 
    date: "Today", 
    time: "10:25 AM",
    method: "BDO Bank Transfer"
  },
  { 
    id: 4998, 
    type: "withdrawal", 
    amount: 15000, 
    status: "pending", 
    date: "Today", 
    time: "09:18 AM",
    method: "GCash"
  },
  { 
    id: 4982, 
    type: "deposit", 
    amount: 37500, 
    status: "completed", 
    date: "Yesterday", 
    time: "03:55 PM",
    method: "Maya"
  },
  { 
    id: 4975, 
    type: "withdrawal", 
    amount: 10000, 
    status: "rejected", 
    date: "Yesterday", 
    time: "02:40 PM",
    method: "BPI Bank Transfer"
  },
  { 
    id: 4950, 
    type: "deposit", 
    amount: 50000, 
    status: "completed", 
    date: "May 10", 
    time: "11:32 AM",
    method: "GCash"
  },
];

interface BankAccountItem {
  id: number;
  accountType: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  isDefault: boolean;
}

const bankAccountsData: BankAccountItem[] = [
  { 
    id: 1, 
    accountType: "bank", 
    bankName: "BDO Unibank", 
    accountNumber: "****6789", 
    accountHolder: "Juan Cruz",
    isDefault: true
  },
  { 
    id: 2, 
    accountType: "bank", 
    bankName: "Bank of the Philippine Islands (BPI)", 
    accountNumber: "****5432", 
    accountHolder: "Juan Cruz",
    isDefault: false
  },
  { 
    id: 3, 
    accountType: "e-wallet", 
    bankName: "GCash", 
    accountNumber: "09** *** **21", 
    accountHolder: "Juan Cruz",
    isDefault: false
  },
  { 
    id: 4, 
    accountType: "e-wallet", 
    bankName: "Maya (PayMaya)", 
    accountNumber: "09** *** **45", 
    accountHolder: "Juan Cruz",
    isDefault: false
  },
];

interface NotificationItem {
  id: number;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  date: string;
  read: boolean;
}

const notificationsData: NotificationItem[] = [
  { 
    id: 1, 
    message: "Your deposit of $500 has been successfully processed", 
    type: "success", 
    date: "Today", 
    read: false
  },
  { 
    id: 2, 
    message: "Your withdrawal request of $300 is being processed", 
    type: "info", 
    date: "Today", 
    read: false
  },
  { 
    id: 3, 
    message: "Welcome bonus of $50 has been credited to your account", 
    type: "success", 
    date: "Yesterday", 
    read: true
  },
  { 
    id: 4, 
    message: "Your withdrawal request was rejected due to insufficient documentation", 
    type: "error", 
    date: "Yesterday", 
    read: true
  },
  { 
    id: 5, 
    message: "New promotional offer: Get 10% bonus on your next deposit", 
    type: "info", 
    date: "May 10", 
    read: true
  },
];

const balanceHistoryData = [
  { day: "Mon", balance: 58000 },
  { day: "Tue", balance: 85000 },
  { day: "Wed", balance: 72000 },
  { day: "Thu", balance: 95000 },
  { day: "Fri", balance: 89000 },
  { day: "Sat", balance: 110000 },
  { day: "Sun", balance: 125000 },
];

export default function PlayerDashboard() {
  const { user, logoutMutation } = useAuth();
  const [activeTab, setActiveTab] = useState("home");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [balanceVisible, setBalanceVisible] = useState(true);
  
  // Redirect if user is not a player
  if (user?.role !== "player") {
    return <Redirect to="/" />;
  }
  
  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        navigate("/auth");
      }
    });
  };
  
  const handleCopyReferralCode = () => {
    navigator.clipboard.writeText("PLAY5501");
    toast({
      title: "Referral code copied",
      description: "Share with friends to earn rewards!",
      duration: 3000,
    });
  };
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };
  
  // For mobile-friendly interface, we use a different layout
  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Top App Bar with Balance */}
      <header className="sticky top-0 z-10 bg-gradient-to-r from-primary to-primary-600 text-primary-foreground shadow-md">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Logo height={50} width={50} className="bg-white p-1 rounded-lg" />
              <h1 className="font-semibold text-2xl">TMpay</h1>
            </div>
            <div className="flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-primary-foreground">
                    <BellRing className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {notificationsData.slice(0, 3).map((notification) => (
                    <DropdownMenuItem key={notification.id} className="p-3 cursor-default">
                      <div className={`p-2 rounded-full mr-2 flex-shrink-0 ${
                        notification.type === 'success' ? 'bg-green-100' : 
                        notification.type === 'error' ? 'bg-red-100' : 
                        notification.type === 'warning' ? 'bg-yellow-100' : 'bg-blue-100'
                      }`}>
                        {notification.type === 'success' ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : notification.type === 'error' ? (
                          <XCircle className="h-4 w-4 text-red-600" />
                        ) : notification.type === 'warning' ? (
                          <AlertCircle className="h-4 w-4 text-yellow-600" />
                        ) : (
                          <BellRing className="h-4 w-4 text-blue-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{notification.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">{notification.date}</p>
                      </div>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="justify-center cursor-pointer" onClick={() => setActiveTab("notifications")}>
                    View all notifications
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-primary-foreground rounded-full h-8 w-8 bg-white/10">
                    <User className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer" onClick={() => setActiveTab("profile")}>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer" onClick={() => setActiveTab("settings")}>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer text-red-500" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          
          <div className="mt-4 p-4 bg-white text-primary rounded-xl shadow-lg border border-primary/10">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Available Balance</p>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold">
                    {balanceVisible ? formatCurrency(125000) : "••••••"}
                  </h2>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6"
                    onClick={() => setBalanceVisible(!balanceVisible)}
                  >
                    {balanceVisible ? (
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path><line x1="2" x2="22" y1="2" y2="22"></line></svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    )}
                  </Button>
                </div>
              </div>
              <Button variant="outline" size="sm" className="gap-1 border-primary/20">
                <RefreshCw className="h-4 w-4" /> Refresh
              </Button>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mt-4">
              <Button 
                className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700" 
                onClick={() => setActiveTab("deposit")}
              >
                <Upload className="mr-2 h-4 w-4" /> Deposit
              </Button>
              <Button 
                className="h-11 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700" 
                onClick={() => setActiveTab("withdraw")}
              >
                <Download className="mr-2 h-4 w-4" /> Withdraw
              </Button>
            </div>
            
            <div className="flex gap-2 mt-3">
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-xs text-muted-foreground flex-1 h-8"
                onClick={handleCopyReferralCode}
              >
                <Share2 className="h-3 w-3 mr-1" /> Share referral code
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-xs text-muted-foreground flex-1 h-8"
                onClick={() => setActiveTab("transactions")}
              >
                <History className="h-3 w-3 mr-1" /> Transaction history
              </Button>
            </div>
          </div>
        </div>
      </header>
      
      {/* Main Content Area */}
      <main className="flex-1 container py-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-4 h-14 mb-4">
            <TabsTrigger value="home" className="flex flex-col items-center py-1 h-full data-[state=active]:text-primary">
              <Home className="h-4 w-4 mb-1" />
              <span className="text-xs">Home</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex flex-col items-center py-1 h-full data-[state=active]:text-primary">
              <History className="h-4 w-4 mb-1" />
              <span className="text-xs">History</span>
            </TabsTrigger>
            <TabsTrigger value="accounts" className="flex flex-col items-center py-1 h-full data-[state=active]:text-primary">
              <CreditCard className="h-4 w-4 mb-1" />
              <span className="text-xs">Accounts</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex flex-col items-center py-1 h-full data-[state=active]:text-primary">
              <User className="h-4 w-4 mb-1" />
              <span className="text-xs">Profile</span>
            </TabsTrigger>
          </TabsList>
          
          {/* Home Tab */}
          <TabsContent value="home" className="mt-0 space-y-4">
            {/* Special Promo Cards */}
            <div className="overflow-x-auto pb-2 -mx-4 px-4">
              <div className="flex gap-3 w-max pb-2">
                <Card className="w-[280px] flex-shrink-0 border-0 shadow-lg bg-gradient-to-r from-purple-500 to-indigo-600 text-white">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-white text-base">Referral Bonus</CardTitle>
                      <Gift className="h-5 w-5 text-white/80" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-white/80 text-sm mb-3">
                      Earn up to 5% commission on all your referrals' deposits
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-7 bg-white/20 rounded px-2 flex items-center">
                        <span className="font-mono text-xs">PLAY5501</span>
                      </div>
                      <Button size="sm" variant="secondary" className="h-7 px-2 bg-white/10 border-0 hover:bg-white/20" onClick={handleCopyReferralCode}>
                        <Copy className="h-3 w-3 mr-1" /> Copy
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="w-[280px] flex-shrink-0 border-0 shadow-lg bg-gradient-to-r from-amber-500 to-orange-600 text-white">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-white text-base">Daily Reward</CardTitle>
                      <DollarSign className="h-5 w-5 text-white/80" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-white/80 text-sm mb-1">
                      Claim your ₱250 bonus today!
                    </p>
                    <div className="mb-2">
                      <Progress value={35} className="h-2 bg-white/20" />
                      <div className="flex justify-between mt-1">
                        <span className="text-xs text-white/80">7h left</span>
                        <span className="text-xs text-white/80">35/100 points</span>
                      </div>
                    </div>
                    <Button size="sm" className="w-full bg-white/10 hover:bg-white/20 border-0">
                      <Zap className="h-3 w-3 mr-1" /> Claim Reward
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
            
            {/* Recent Transactions */}
            <Card className="border border-border/40 shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">Recent Transactions</CardTitle>
                  <Button variant="ghost" size="sm" className="gap-1 text-xs" onClick={() => setActiveTab("history")}>
                    View All <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y">
                  {recentTransactionsData.slice(0, 3).map((transaction) => (
                    <div 
                      key={transaction.id} 
                      className="flex items-center justify-between p-4 hover:bg-muted/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${
                          transaction.type === 'deposit' ? 'bg-green-100' : 'bg-blue-100'
                        }`}>
                          {transaction.type === 'deposit' ? (
                            <Upload className={`h-4 w-4 text-green-600`} />
                          ) : (
                            <Download className={`h-4 w-4 text-blue-600`} />
                          )}
                        </div>
                        <div>
                          <p className="font-medium capitalize">{transaction.type}</p>
                          <p className="text-xs text-muted-foreground">{transaction.date} • {transaction.time}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(transaction.amount)}</p>
                        <Badge
                          variant={
                            transaction.status === 'completed' ? 'outline' : 
                            transaction.status === 'pending' ? 'secondary' : 'destructive'
                          }
                          className={`text-xs ${
                            transaction.status === 'completed' ? 'text-green-500' : 
                            transaction.status === 'pending' ? 'text-yellow-500' : 'text-red-500'
                          }`}
                        >
                          {transaction.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
              {recentTransactionsData.length === 0 && (
                <div className="py-8 text-center">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-4">
                    <History className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold">No transactions yet</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Start by making a deposit to your account
                  </p>
                </div>
              )}
            </Card>
            
            {/* Balance History */}
            <Card className="border border-border/40 shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-lg">Balance History</CardTitle>
                    <CardDescription>Last 7 days</CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="h-8">
                        Weekly <ArrowRight className="ml-1 h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Daily</DropdownMenuItem>
                      <DropdownMenuItem>Weekly</DropdownMenuItem>
                      <DropdownMenuItem>Monthly</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[200px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={balanceHistoryData}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} vertical={false} />
                      <XAxis dataKey="day" />
                      <YAxis 
                        tickFormatter={(value) => `₱${value}`}
                        domain={['dataMin - 10000', 'dataMax + 10000']}
                      />
                      <Tooltip 
                        formatter={(value) => [`₱${value}`, 'Balance']} 
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.9)",
                          border: "1px solid #e2e8f0",
                          borderRadius: "6px"
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="balance" 
                        stroke="#8884d8" 
                        strokeWidth={2}
                        dot={{ r: 4, strokeWidth: 2 }}
                        activeDot={{ r: 6, strokeWidth: 0 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            
            {/* Quick Actions */}
            <Card className="border border-border/40 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-auto py-3 flex flex-col gap-1 border-gray-200 hover:border-primary hover:bg-primary/5"
                    onClick={() => setActiveTab("deposit")}
                  >
                    <div className="p-2 rounded-full bg-green-100">
                      <Upload className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-xs font-medium">Deposit</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-auto py-3 flex flex-col gap-1 border-gray-200 hover:border-primary hover:bg-primary/5"
                    onClick={() => setActiveTab("withdraw")}
                  >
                    <div className="p-2 rounded-full bg-blue-100">
                      <Download className="h-4 w-4 text-blue-600" />
                    </div>
                    <span className="text-xs font-medium">Withdraw</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-auto py-3 flex flex-col gap-1 border-gray-200 hover:border-primary hover:bg-primary/5"
                    onClick={() => setActiveTab("history")}
                  >
                    <div className="p-2 rounded-full bg-purple-100">
                      <History className="h-4 w-4 text-purple-600" />
                    </div>
                    <span className="text-xs font-medium">History</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-auto py-3 flex flex-col gap-1 border-gray-200 hover:border-primary hover:bg-primary/5"
                    onClick={() => setActiveTab("accounts")}
                  >
                    <div className="p-2 rounded-full bg-orange-100">
                      <CreditCard className="h-4 w-4 text-orange-600" />
                    </div>
                    <span className="text-xs font-medium">Bank</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-auto py-3 flex flex-col gap-1 border-gray-200 hover:border-primary hover:bg-primary/5"
                  >
                    <div className="p-2 rounded-full bg-cyan-100">
                      <PhoneCall className="h-4 w-4 text-cyan-600" />
                    </div>
                    <span className="text-xs font-medium">Support</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-auto py-3 flex flex-col gap-1 border-gray-200 hover:border-primary hover:bg-primary/5"
                    onClick={() => setActiveTab("profile")}
                  >
                    <div className="p-2 rounded-full bg-gray-100">
                      <User className="h-4 w-4 text-gray-600" />
                    </div>
                    <span className="text-xs font-medium">Profile</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Recent Notifications */}
            <Card className="border border-border/40 shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">Notifications</CardTitle>
                  <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">
                    {notificationsData.filter(n => !n.read).length} unread
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y">
                  {notificationsData.slice(0, 3).map((notification) => (
                    <div 
                      key={notification.id} 
                      className={`p-4 hover:bg-muted/50 ${!notification.read ? 'bg-muted/20' : ''}`}
                    >
                      <div className="flex gap-3">
                        <div className={`p-2 rounded-full flex-shrink-0 ${
                          notification.type === 'success' ? 'bg-green-100' : 
                          notification.type === 'error' ? 'bg-red-100' : 
                          notification.type === 'warning' ? 'bg-yellow-100' : 'bg-blue-100'
                        }`}>
                          {notification.type === 'success' ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : notification.type === 'error' ? (
                            <XCircle className="h-4 w-4 text-red-600" />
                          ) : notification.type === 'warning' ? (
                            <AlertCircle className="h-4 w-4 text-yellow-600" />
                          ) : (
                            <BellRing className="h-4 w-4 text-blue-600" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm">{notification.message}</p>
                          <p className="text-xs text-muted-foreground mt-1">{notification.date}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="p-0">
                <Button 
                  variant="ghost" 
                  className="w-full rounded-t-none h-10" 
                  onClick={() => setActiveTab("notifications")}
                >
                  View All Notifications
                </Button>
              </CardFooter>
            </Card>
            
            {/* Support Section */}
            <Card className="border border-border/40 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Need Help?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 cursor-pointer transition-colors">
                    <div className="p-2.5 rounded-full bg-primary/10">
                      <PhoneCall className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Contact Your Agent</p>
                      <p className="text-xs text-muted-foreground">Get direct support from your agent</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 cursor-pointer transition-colors">
                    <div className="p-2.5 rounded-full bg-primary/10">
                      <HelpCircle className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">FAQ & Help Center</p>
                      <p className="text-xs text-muted-foreground">Find answers to common questions</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Transaction History Tab */}
          <TabsContent value="history" className="mt-0 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Transaction History</CardTitle>
                <CardDescription>
                  View your complete transaction history
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y">
                  {recentTransactionsData.map((transaction) => (
                    <div 
                      key={transaction.id} 
                      className="flex items-center justify-between p-4 hover:bg-muted/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${
                          transaction.type === 'deposit' ? 'bg-green-100' : 'bg-blue-100'
                        }`}>
                          {transaction.type === 'deposit' ? (
                            <Upload className={`h-4 w-4 text-green-600`} />
                          ) : (
                            <Download className={`h-4 w-4 text-blue-600`} />
                          )}
                        </div>
                        <div>
                          <p className="font-medium capitalize">{transaction.type}</p>
                          <div className="flex items-center text-xs text-muted-foreground gap-1">
                            <span>{transaction.date} • {transaction.time}</span>
                            <span className="text-xs">•</span>
                            <span className="text-xs">{transaction.method}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(transaction.amount)}</p>
                        <Badge
                          variant={
                            transaction.status === 'completed' ? 'outline' : 
                            transaction.status === 'pending' ? 'secondary' : 'destructive'
                          }
                          className={`text-xs ${
                            transaction.status === 'completed' ? 'text-green-500' : 
                            transaction.status === 'pending' ? 'text-yellow-500' : 'text-red-500'
                          }`}
                        >
                          {transaction.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" size="sm" disabled>Previous</Button>
                <Button variant="outline" size="sm" disabled>Next</Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          {/* Bank Accounts Tab */}
          <TabsContent value="accounts" className="mt-0 space-y-4">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Bank Accounts</CardTitle>
                    <CardDescription>
                      Manage your bank accounts for deposits and withdrawals
                    </CardDescription>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button size="sm">
                        <Plus className="h-4 w-4 mr-1" /> Add
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Bank Account</DialogTitle>
                        <DialogDescription>
                          Add a new bank account for withdrawals
                        </DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium" htmlFor="accountType">Account Type</label>
                          <select 
                            id="accountType" 
                            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <option value="bank">Bank Account</option>
                            <option value="e-wallet">E-Wallet</option>
                          </select>
                        </div>
                        
                        <div className="space-y-2">
                          <label className="text-sm font-medium" htmlFor="bankName">Bank Name</label>
                          <Input id="bankName" placeholder="Enter bank name" />
                        </div>
                        
                        <div className="space-y-2">
                          <label className="text-sm font-medium" htmlFor="accountNumber">Account Number</label>
                          <Input id="accountNumber" placeholder="Enter account number" />
                        </div>
                        
                        <div className="space-y-2">
                          <label className="text-sm font-medium" htmlFor="accountHolder">Account Holder Name</label>
                          <Input id="accountHolder" placeholder="Enter account holder name" />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit">Add Account</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y">
                  {bankAccountsData.map((account) => (
                    <div 
                      key={account.id} 
                      className="p-4 hover:bg-muted/50"
                    >
                      <div className="flex justify-between items-center mb-1">
                        <div className="flex items-center gap-2">
                          <div className={`p-2 rounded-full ${
                            account.accountType === 'bank' ? 'bg-blue-100' : 'bg-purple-100'
                          }`}>
                            {account.accountType === 'bank' ? (
                              <CreditCard className="h-4 w-4 text-blue-600" />
                            ) : (
                              <Wallet className="h-4 w-4 text-purple-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{account.bankName}</p>
                            <p className="text-xs text-muted-foreground capitalize">{account.accountType}</p>
                          </div>
                        </div>
                        {account.isDefault && (
                          <Badge variant="outline" className="text-green-500">Default</Badge>
                        )}
                      </div>
                      <div className="ml-8 pl-2 space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Account Number:</span>
                          <span>{account.accountNumber}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Account Holder:</span>
                          <span>{account.accountHolder}</span>
                        </div>
                      </div>
                      <div className="ml-8 pl-2 mt-3 flex gap-2">
                        {!account.isDefault && (
                          <Button variant="outline" size="sm" className="text-xs h-7">Set as Default</Button>
                        )}
                        <Button variant="outline" size="sm" className="text-xs h-7">Edit</Button>
                        {!account.isDefault && (
                          <Button variant="outline" size="sm" className="text-xs h-7 text-red-500">Remove</Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* User Profile Tab */}
          <TabsContent value="profile" className="mt-0 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>User Profile</CardTitle>
                <CardDescription>
                  Manage your personal information and settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col items-center gap-2 mb-4">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-10 w-10 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg">Juan Cruz</h3>
                  <Badge>Player</Badge>
                </div>
                
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Username</label>
                    <div className="flex items-center">
                      <div className="p-2 bg-muted rounded w-full">player</div>
                      <Button variant="ghost" size="icon" className="ml-2" onClick={() => {
                        navigator.clipboard.writeText("player");
                        toast({
                          title: "Username copied",
                          description: "Username copied to clipboard",
                          duration: 3000,
                        });
                      }}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Email</label>
                    <div className="p-2 bg-muted rounded">juan.cruz@example.com</div>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Phone Number</label>
                    <div className="p-2 bg-muted rounded">+63 917 123 4567</div>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Agent</label>
                    <div className="p-2 bg-muted rounded flex justify-between items-center">
                      <span>Carlo Santos</span>
                      <Button variant="ghost" size="sm" className="h-7 text-xs">
                        <PhoneCall className="h-3 w-3 mr-1" /> Contact
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <label className="text-sm font-medium">Verification Status</label>
                      <Badge variant="outline" className="text-green-500">Verified</Badge>
                    </div>
                    <div className="space-y-2 mt-2">
                      <div className="flex justify-between text-sm">
                        <div className="flex items-center">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                          <span>Identity Verification</span>
                        </div>
                        <Badge variant="outline" className="text-green-500">Complete</Badge>
                      </div>
                      <div className="flex justify-between text-sm">
                        <div className="flex items-center">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                          <span>Phone Verification</span>
                        </div>
                        <Badge variant="outline" className="text-green-500">Complete</Badge>
                      </div>
                      <div className="flex justify-between text-sm">
                        <div className="flex items-center">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                          <span>Bank Account Verification</span>
                        </div>
                        <Badge variant="outline" className="text-green-500">Complete</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline">Change Password</Button>
                <Button>Edit Profile</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Account Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Notification Preferences</p>
                    <p className="text-sm text-muted-foreground">Manage how you receive notifications</p>
                  </div>
                  <Button variant="outline" size="sm">Manage</Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Transaction Limits</p>
                    <p className="text-sm text-muted-foreground">View and manage your transaction limits</p>
                  </div>
                  <Button variant="outline" size="sm">View</Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Security Settings</p>
                    <p className="text-sm text-muted-foreground">Manage your account security settings</p>
                  </div>
                  <Button variant="outline" size="sm">Manage</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Deposit Tab */}
          <TabsContent value="deposit" className="mt-0 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Make a Deposit</CardTitle>
                <CardDescription>
                  Choose a payment method to make a deposit
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Amount to Deposit</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₱</span>
                    <Input className="pl-7" placeholder="Enter amount" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Quick Amounts</label>
                  <div className="grid grid-cols-3 gap-2">
                    <Button variant="outline">₱5,000</Button>
                    <Button variant="outline">₱10,000</Button>
                    <Button variant="outline">₱25,000</Button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Payment Method</label>
                  <select 
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select payment method</option>
                    <option value="bdo">BDO Bank Transfer</option>
                    <option value="bpi">BPI Bank Transfer</option>
                    <option value="gcash">GCash</option>
                    <option value="maya">Maya (PayMaya)</option>
                    <option value="cash">Cash (via Agent)</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Upload Receipt</label>
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-md p-6 flex flex-col items-center justify-center">
                    <FileText className="h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground mb-2">Drag & drop your receipt here or click to browse</p>
                    <Button variant="outline" size="sm">Select File</Button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Notes (Optional)</label>
                  <Textarea placeholder="Add any notes about this deposit..." />
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Submit Deposit Request</Button>
              </CardFooter>
            </Card>
            
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Important</AlertTitle>
              <AlertDescription>
                Please upload a receipt of your transaction to expedite the deposit process.
              </AlertDescription>
            </Alert>
          </TabsContent>
          
          {/* Withdraw Tab */}
          <TabsContent value="withdraw" className="mt-0 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Make a Withdrawal</CardTitle>
                <CardDescription>
                  Withdraw funds to your bank account or e-wallet
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Amount to Withdraw</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₱</span>
                    <Input className="pl-7" placeholder="Enter amount" />
                  </div>
                  <p className="text-xs text-muted-foreground">Available Balance: ₱125,000</p>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Withdrawal Method</label>
                  <select 
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select withdrawal method</option>
                    <option value="bdo">BDO Bank Transfer</option>
                    <option value="bpi">BPI Bank Transfer</option>
                    <option value="gcash">GCash</option>
                    <option value="maya">Maya (PayMaya)</option>
                    <option value="instapay">InstaPay</option>
                    <option value="pesonet">PESONet</option>
                    <option value="cash">Cash (via Agent)</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Bank Account</label>
                  <select 
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select bank account</option>
                    {bankAccountsData.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.bankName} - {account.accountNumber}
                        {account.isDefault ? ' (Default)' : ''}
                      </option>
                    ))}
                  </select>
                  <div className="flex justify-between text-xs">
                    <Button variant="link" className="h-auto p-0" size="sm" onClick={() => setActiveTab("accounts")}>
                      Manage Bank Accounts
                    </Button>
                    <p className="text-muted-foreground">Only verified accounts are shown</p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Notes (Optional)</label>
                  <Textarea placeholder="Add any notes about this withdrawal..." />
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Submit Withdrawal Request</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Withdrawal Limits & Processing Times</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Minimum Withdrawal:</span>
                    <span>₱1,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Maximum Withdrawal:</span>
                    <span>₱100,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Daily Limit:</span>
                    <span>₱200,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Processing Time:</span>
                    <span>1-24 hours</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Alert>
              <Clock className="h-4 w-4" />
              <AlertTitle>Processing Time</AlertTitle>
              <AlertDescription>
                Withdrawal requests are typically processed within 1-2 hours. GCash and Maya transfers are instant, while bank transfers via InstaPay or PESONet may take up to 24 hours to reflect in your account.
              </AlertDescription>
            </Alert>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}