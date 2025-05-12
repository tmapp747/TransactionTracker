import { useState } from "react";
import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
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
  HelpCircle
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Redirect } from "wouter";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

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
    amount: 500, 
    status: "completed", 
    date: "Today", 
    time: "10:25 AM",
    method: "Bank Transfer"
  },
  { 
    id: 4998, 
    type: "withdrawal", 
    amount: 300, 
    status: "pending", 
    date: "Today", 
    time: "09:18 AM",
    method: "Bank Transfer"
  },
  { 
    id: 4982, 
    type: "deposit", 
    amount: 750, 
    status: "completed", 
    date: "Yesterday", 
    time: "03:55 PM",
    method: "E-Wallet"
  },
  { 
    id: 4975, 
    type: "withdrawal", 
    amount: 200, 
    status: "rejected", 
    date: "Yesterday", 
    time: "02:40 PM",
    method: "Bank Transfer"
  },
  { 
    id: 4950, 
    type: "deposit", 
    amount: 1000, 
    status: "completed", 
    date: "May 10", 
    time: "11:32 AM",
    method: "Bank Transfer"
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
    bankName: "Bank of America", 
    accountNumber: "****6789", 
    accountHolder: "John Smith",
    isDefault: true
  },
  { 
    id: 2, 
    accountType: "e-wallet", 
    bankName: "PayPal", 
    accountNumber: "****8321", 
    accountHolder: "John Smith",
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
  { day: "Mon", balance: 1200 },
  { day: "Tue", balance: 1750 },
  { day: "Wed", balance: 1500 },
  { day: "Thu", balance: 2000 },
  { day: "Fri", balance: 1800 },
  { day: "Sat", balance: 2200 },
  { day: "Sun", balance: 2500 },
];

export default function PlayerDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("home");
  
  // Redirect if user is not a player
  if (user?.role !== "player") {
    return <Redirect to="/" />;
  }
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };
  
  // For mobile-friendly interface, we use a different layout
  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Top App Bar with Balance */}
      <header className="sticky top-0 z-10 bg-primary text-primary-foreground shadow-md">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              <h1 className="font-semibold">TMpay</h1>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="text-primary-foreground">
                <BellRing className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-primary-foreground">
                <Settings className="h-5 w-5" />
              </Button>
            </div>
          </div>
          
          <div className="mt-4 p-4 bg-primary-foreground text-primary rounded-lg shadow-inner">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-muted-foreground">Available Balance</p>
                <h2 className="text-2xl font-bold">{formatCurrency(2500)}</h2>
              </div>
              <Button variant="ghost" size="sm" className="gap-1">
                <RefreshCw className="h-4 w-4" /> Refresh
              </Button>
            </div>
            
            <div className="flex gap-2 mt-4">
              <Button className="flex-1 h-10" onClick={() => setActiveTab("deposit")}>
                <Upload className="mr-2 h-4 w-4" /> Deposit
              </Button>
              <Button className="flex-1 h-10" variant="outline" onClick={() => setActiveTab("withdraw")}>
                <Download className="mr-2 h-4 w-4" /> Withdraw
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
            {/* Recent Transactions */}
            <Card>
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
            </Card>
            
            {/* Balance History */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Balance History</CardTitle>
                <CardDescription>Last 7 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[200px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={balanceHistoryData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="day" />
                      <YAxis 
                        tickFormatter={(value) => `$${value}`}
                        domain={['dataMin - 200', 'dataMax + 200']}
                      />
                      <Tooltip formatter={(value) => [`$${value}`, 'Balance']} />
                      <Line 
                        type="monotone" 
                        dataKey="balance" 
                        stroke="#8884d8" 
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            
            {/* Quick Actions */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-auto py-3 flex flex-col gap-1"
                    onClick={() => setActiveTab("deposit")}
                  >
                    <Upload className="h-5 w-5 text-green-600" />
                    <span className="text-xs">Deposit</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-auto py-3 flex flex-col gap-1"
                    onClick={() => setActiveTab("withdraw")}
                  >
                    <Download className="h-5 w-5 text-blue-600" />
                    <span className="text-xs">Withdraw</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-auto py-3 flex flex-col gap-1"
                  >
                    <History className="h-5 w-5 text-purple-600" />
                    <span className="text-xs">History</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-auto py-3 flex flex-col gap-1"
                    onClick={() => setActiveTab("accounts")}
                  >
                    <CreditCard className="h-5 w-5 text-orange-600" />
                    <span className="text-xs">Accounts</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-auto py-3 flex flex-col gap-1"
                  >
                    <PhoneCall className="h-5 w-5 text-cyan-600" />
                    <span className="text-xs">Support</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-auto py-3 flex flex-col gap-1"
                    onClick={() => setActiveTab("profile")}
                  >
                    <User className="h-5 w-5 text-gray-600" />
                    <span className="text-xs">Profile</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Recent Notifications */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">Notifications</CardTitle>
                  <Badge>{notificationsData.filter(n => !n.read).length}</Badge>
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
              <CardFooter>
                <Button variant="ghost" className="w-full text-sm" size="sm">
                  View All Notifications
                </Button>
              </CardFooter>
            </Card>
            
            {/* Support Section */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Need Help?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" className="h-8 w-8">
                      <PhoneCall className="h-4 w-4" />
                    </Button>
                    <div>
                      <p className="text-sm font-medium">Contact Your Agent</p>
                      <p className="text-xs text-muted-foreground">Get direct support from your agent</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" className="h-8 w-8">
                      <HelpCircle className="h-4 w-4" />
                    </Button>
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
                  <h3 className="font-semibold text-lg">John Smith</h3>
                  <Badge>Player</Badge>
                </div>
                
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Username</label>
                    <div className="flex items-center">
                      <div className="p-2 bg-muted rounded w-full">Player5501</div>
                      <Button variant="ghost" size="icon" className="ml-2">
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Email</label>
                    <div className="p-2 bg-muted rounded">john.smith@example.com</div>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Phone Number</label>
                    <div className="p-2 bg-muted rounded">+1 (555) 123-4567</div>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Agent</label>
                    <div className="p-2 bg-muted rounded flex justify-between items-center">
                      <span>Kevin Zhang</span>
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
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                    <Input className="pl-7" placeholder="Enter amount" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Quick Amounts</label>
                  <div className="grid grid-cols-3 gap-2">
                    <Button variant="outline">$100</Button>
                    <Button variant="outline">$500</Button>
                    <Button variant="outline">$1,000</Button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Payment Method</label>
                  <select 
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select payment method</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="e_wallet">E-Wallet</option>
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
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                    <Input className="pl-7" placeholder="Enter amount" />
                  </div>
                  <p className="text-xs text-muted-foreground">Available Balance: $2,500</p>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Withdrawal Method</label>
                  <select 
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select withdrawal method</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="e_wallet">E-Wallet</option>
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
                    <span>$50</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Maximum Withdrawal:</span>
                    <span>$5,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Daily Limit:</span>
                    <span>$10,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Processing Time:</span>
                    <span>1-2 business days</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Alert>
              <Clock className="h-4 w-4" />
              <AlertTitle>Processing Time</AlertTitle>
              <AlertDescription>
                Withdrawal requests are typically processed within 24 hours. Bank transfers may take 1-2 business days to reflect in your account.
              </AlertDescription>
            </Alert>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}