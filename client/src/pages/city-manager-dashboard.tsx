import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { Transaction } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  ArrowRight, 
  BarChart3, 
  CircleDollarSign, 
  Users, 
  TrendingUp, 
  MapPin,
  Phone,
  Mail,
  Check,
  X,
  Clock,
  Loader2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Redirect } from "wouter";

// Sample transaction distribution by hour - this would ideally come from the API
const dailyTransactionData = [
  { hour: "8AM", value: 12 },
  { hour: "9AM", value: 18 },
  { hour: "10AM", value: 26 },
  { hour: "11AM", value: 32 },
  { hour: "12PM", value: 28 },
  { hour: "1PM", value: 24 },
  { hour: "2PM", value: 30 },
  { hour: "3PM", value: 35 },
  { hour: "4PM", value: 38 },
  { hour: "5PM", value: 32 },
  { hour: "6PM", value: 28 },
  { hour: "7PM", value: 24 },
  { hour: "8PM", value: 20 },
];

// Default area performance data if API doesn't return any
const defaultAreasPerformanceData = [
  { name: "Downtown", transactions: 85, revenue: 850, agents: 5, growth: 12 },
  { name: "North Side", transactions: 62, revenue: 620, agents: 4, growth: 9 },
  { name: "East End", transactions: 58, revenue: 580, agents: 3, growth: 7 },
  { name: "West Hills", transactions: 48, revenue: 480, agents: 3, growth: 5 },
  { name: "South Park", transactions: 32, revenue: 320, agents: 2, growth: 6 },
];

interface AreaManagerItem {
  id: number;
  name: string;
  area: string;
  performance: number;
  transactionVolume: number;
  playerCount: number;
  contactNumber: string;
  email: string;
}

const areaManagersData: AreaManagerItem[] = [
  { 
    id: 1, 
    name: "Alex Thompson", 
    area: "Downtown", 
    performance: 92, 
    transactionVolume: 24500, 
    playerCount: 180,
    contactNumber: "+1-555-123-4567",
    email: "alex.thompson@tmpay.com"
  },
  { 
    id: 2, 
    name: "Jessica Kim", 
    area: "North Side", 
    performance: 87, 
    transactionVolume: 18700, 
    playerCount: 145,
    contactNumber: "+1-555-234-5678",
    email: "jessica.kim@tmpay.com"
  },
  { 
    id: 3, 
    name: "Marcus Johnson", 
    area: "East End", 
    performance: 85, 
    transactionVolume: 16800, 
    playerCount: 130,
    contactNumber: "+1-555-345-6789",
    email: "marcus.johnson@tmpay.com"
  },
  { 
    id: 4, 
    name: "Priya Patel", 
    area: "West Hills", 
    performance: 89, 
    transactionVolume: 15200, 
    playerCount: 120,
    contactNumber: "+1-555-456-7890",
    email: "priya.patel@tmpay.com"
  },
  { 
    id: 5, 
    name: "Thomas Martinez", 
    area: "South Park", 
    performance: 82, 
    transactionVolume: 12400, 
    playerCount: 95,
    contactNumber: "+1-555-567-8901",
    email: "thomas.martinez@tmpay.com"
  },
];

interface TransactionItem {
  id: number;
  player: string;
  amount: number;
  type: 'deposit' | 'withdrawal';
  status: 'pending' | 'completed' | 'failed';
  time: string;
  area: string;
}

const recentTransactionsData: TransactionItem[] = [
  { id: 5501, player: "User5501", amount: 250, type: "deposit", status: "completed", time: "10:32 AM", area: "Downtown" },
  { id: 5502, player: "User8832", amount: 120, type: "withdrawal", status: "pending", time: "10:28 AM", area: "North Side" },
  { id: 5503, player: "User6723", amount: 500, type: "deposit", status: "completed", time: "10:15 AM", area: "East End" },
  { id: 5504, player: "User3391", amount: 75, type: "withdrawal", status: "completed", time: "10:02 AM", area: "Downtown" },
  { id: 5505, player: "User4482", amount: 300, type: "deposit", status: "failed", time: "9:58 AM", area: "West Hills" },
  { id: 5506, player: "User9924", amount: 180, type: "withdrawal", status: "pending", time: "9:45 AM", area: "South Park" },
  { id: 5507, player: "User1123", amount: 420, type: "deposit", status: "completed", time: "9:37 AM", area: "Downtown" },
  { id: 5508, player: "User7745", amount: 150, type: "withdrawal", status: "completed", time: "9:30 AM", area: "North Side" },
];

export default function CityManagerDashboard() {
  const { user } = useAuth();
  
  // Redirect if user is not a city manager
  if (user?.role !== "city_manager") {
    return <Redirect to="/" />;
  }
  
  // Define types for dashboard metrics
  interface AreaPerformance {
    name: string;
    transactions: number;
    revenue: number;
    agents: number;
    growth: number;
  }
  
  interface DashboardMetrics {
    areasPerformance: AreaPerformance[];
    totalDeposits: number;
    totalWithdrawals: number;
    totalTransactions: number;
    totalAgents: number;
    areaManagersCount: number;
    pendingTransactions: number;
  }
  
  // Fetch dashboard metrics from API
  const { data: dashboardMetrics = {} as DashboardMetrics, isLoading: isLoadingMetrics } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard-metrics"],
    enabled: !!user && user.role === "city_manager",
  });
  
  // Fetch transactions for this manager
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    enabled: !!user,
  });
  
  // Calculate metrics from real data or use defaults
  const areasPerformanceData = dashboardMetrics?.areasPerformance?.length > 0
    ? dashboardMetrics.areasPerformance
    : defaultAreasPerformanceData;
    
  const totalRevenue = dashboardMetrics?.totalDeposits || 0;
  const totalTransactions = dashboardMetrics?.totalTransactions || 0;
  const totalAgents = dashboardMetrics?.totalAgents || 0;
  const areaManagersCount = dashboardMetrics?.areaManagersCount || 0;
  const pendingTransactions = dashboardMetrics?.pendingTransactions || 0;
  
  // Calculate average growth (would need historical data for real calculation)
  const avgGrowth = areasPerformanceData.length > 0
    ? areasPerformanceData.reduce((sum: number, item: any) => sum + (item.growth || 0), 0) / areasPerformanceData.length
    : 5; // Default value
    
  // Filter recent transactions
  const recentTransactionsData = transactions.slice(0, 8)
    .map(tx => ({
      id: tx.id,
      player: `User${tx.userId}`, // In a real app, you'd fetch the actual username
      amount: typeof tx.amount === 'string' ? parseFloat(tx.amount) : tx.amount,
      type: tx.type as 'deposit' | 'withdrawal',
      status: tx.status as 'pending' | 'completed' | 'failed',
      time: new Date(tx.requestedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      area: "Various" // In a real app, you'd link this to area info
    }));
    
  // Loading state
  if (isLoadingMetrics) {
    return (
      <Layout title="City Manager Dashboard">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading dashboard data...</span>
        </div>
      </Layout>
    );
  }
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };
  
  return (
    <Layout title="City Manager Dashboard">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              City Revenue
            </CardTitle>
            <CircleDollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">
              +{avgGrowth.toFixed(1)}% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Transactions
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTransactions}</div>
            <p className="text-xs text-muted-foreground">
              {pendingTransactions} pending approval
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Area Managers & Agents
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{areaManagersData.length} / {totalAgents}</div>
            <p className="text-xs text-muted-foreground">
              Managers / Agents
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Growth Rate
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{avgGrowth.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Compared to last quarter
            </p>
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="overview" className="mt-6">
        <TabsList>
          <TabsTrigger value="overview">City Overview</TabsTrigger>
          <TabsTrigger value="areas">Area Performance</TabsTrigger>
          <TabsTrigger value="managers">Area Managers</TabsTrigger>
          <TabsTrigger value="transactions">Live Transactions</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Today's Transaction Volume</CardTitle>
              <CardDescription>
                Hourly transaction count across the city
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={dailyTransactionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#8884d8" 
                    strokeWidth={2} 
                    name="Transactions" 
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Area Performance</CardTitle>
                <CardDescription>
                  Transaction volume by area
                </CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={areasPerformanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="transactions" fill="#8884d8" name="Transactions" />
                    <Bar dataKey="revenue" fill="#82ca9d" name="Revenue ($)" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>
                  Last 8 transactions across the city
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {recentTransactionsData.slice(0, 5).map((transaction) => (
                    <div 
                      key={transaction.id} 
                      className="flex items-center justify-between p-2 rounded-md hover:bg-secondary/10"
                    >
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            transaction.type === 'deposit' ? 'default' : 'secondary'
                          }
                          className="w-20 flex justify-center"
                        >
                          {transaction.type}
                        </Badge>
                        <div className="text-sm">
                          <p className="font-medium">{transaction.player}</p>
                          <p className="text-xs text-muted-foreground">{transaction.time} • {transaction.area}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`font-medium ${
                          transaction.status === 'completed' ? 'text-green-500' :
                          transaction.status === 'pending' ? 'text-yellow-500' :
                          'text-red-500'
                        }`}>
                          {formatCurrency(transaction.amount)}
                        </span>
                        <Badge
                          variant={
                            transaction.status === 'completed' ? 'outline' : 
                            transaction.status === 'pending' ? 'secondary' : 'destructive'
                          }
                          className="capitalize"
                        >
                          {transaction.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">View All Transactions</Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="areas" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Area Performance Metrics</CardTitle>
              <CardDescription>
                Key performance indicators for each area in the city
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                {areasPerformanceData.map((area) => (
                  <div key={area.name} className="flex flex-col space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <h3 className="font-semibold">{area.name}</h3>
                      </div>
                      <Button variant="ghost" size="sm" className="gap-1">
                        Details <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Revenue</p>
                        <p className="text-lg font-semibold">{formatCurrency(area.revenue)}</p>
                      </div>
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Transactions</p>
                        <p className="text-lg font-semibold">{area.transactions}</p>
                      </div>
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Agents</p>
                        <p className="text-lg font-semibold">{area.agents}</p>
                      </div>
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Growth</p>
                        <p className="text-lg font-semibold">+{area.growth}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Agent Activity</CardTitle>
                <CardDescription>
                  Agent performance by area
                </CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={areasPerformanceData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="agents" fill="#8884d8" name="Agents" />
                    <Bar dataKey="transactions" fill="#82ca9d" name="Transactions" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Player Acquisition</CardTitle>
                <CardDescription>
                  New player registration by area
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {areasPerformanceData.map((area, index) => {
                    // Generate fake player acquisition data
                    const newPlayers = Math.ceil(area.revenue / 100 * (0.8 + Math.random() * 0.4));
                    const conversionRate = 60 + Math.round(Math.random() * 25);
                    
                    return (
                      <div key={`acquisition-${area.name}`} className="space-y-1">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm font-medium">{area.name}</span>
                          </div>
                          <span className="text-sm">
                            {newPlayers} new / {conversionRate}% conv.
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="h-2 flex-1 bg-secondary/20 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary" 
                              style={{ width: `${conversionRate}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Launch Acquisition Campaign</Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="managers" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {areaManagersData.map((manager) => (
              <Card key={manager.id}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {manager.name.split(' ').map(name => name[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-md">{manager.name}</CardTitle>
                      <CardDescription>{manager.area} Area Manager</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex flex-col">
                    <div className="flex justify-between text-sm">
                      <span>Performance</span>
                      <span className={`font-medium ${
                        manager.performance > 90 ? 'text-green-500' : 
                        manager.performance > 85 ? 'text-blue-500' : 
                        manager.performance > 80 ? 'text-yellow-500' : 'text-red-500'
                      }`}>
                        {manager.performance}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-secondary/20 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${
                          manager.performance > 90 ? 'bg-green-500' : 
                          manager.performance > 85 ? 'bg-blue-500' : 
                          manager.performance > 80 ? 'bg-yellow-500' : 'bg-red-500'
                        }`} 
                        style={{ width: `${manager.performance}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <div className="bg-secondary/20 p-2 rounded-md">
                      <p className="text-xs text-muted-foreground">Transactions</p>
                      <p className="text-sm font-semibold">{formatCurrency(manager.transactionVolume)}</p>
                    </div>
                    <div className="bg-secondary/20 p-2 rounded-md">
                      <p className="text-xs text-muted-foreground">Players</p>
                      <p className="text-sm font-semibold">{manager.playerCount}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col space-y-1 mt-3">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Phone className="h-3.5 w-3.5 mr-2" />
                      {manager.contactNumber}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Mail className="h-3.5 w-3.5 mr-2" />
                      {manager.email}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex gap-2">
                  <Button variant="outline" className="flex-1">Message</Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="flex-1">Review</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Area Manager Performance Review</DialogTitle>
                        <DialogDescription>
                          {manager.name} - {manager.area} Area Manager
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <h3 className="font-medium">Performance Metrics</h3>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-secondary/20 p-3 rounded-md">
                              <p className="text-sm text-muted-foreground">Transaction Volume</p>
                              <p className="text-lg font-semibold">{formatCurrency(manager.transactionVolume)}</p>
                            </div>
                            <div className="bg-secondary/20 p-3 rounded-md">
                              <p className="text-sm text-muted-foreground">Player Count</p>
                              <p className="text-lg font-semibold">{manager.playerCount}</p>
                            </div>
                            <div className="bg-secondary/20 p-3 rounded-md">
                              <p className="text-sm text-muted-foreground">Transaction Approval</p>
                              <p className="text-lg font-semibold">98%</p>
                            </div>
                            <div className="bg-secondary/20 p-3 rounded-md">
                              <p className="text-sm text-muted-foreground">Response Time</p>
                              <p className="text-lg font-semibold">15 min</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <h3 className="font-medium">Agent Management</h3>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span>Agent Supervision</span>
                              <Badge variant="outline">Good</Badge>
                            </div>
                            <div className="flex justify-between items-center">
                              <span>Team Morale</span>
                              <Badge variant="outline">Excellent</Badge>
                            </div>
                            <div className="flex justify-between items-center">
                              <span>Training Effectiveness</span>
                              <Badge variant="outline">Average</Badge>
                            </div>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <h3 className="font-medium">Action Items</h3>
                          <div className="space-y-2">
                            <div className="flex items-start gap-2">
                              <Check className="h-5 w-5 text-green-500 mt-0.5" />
                              <div>
                                <p className="font-medium">Player Retention Strategy</p>
                                <p className="text-sm text-muted-foreground">Successfully implemented retention program</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-2">
                              <Clock className="h-5 w-5 text-yellow-500 mt-0.5" />
                              <div>
                                <p className="font-medium">Agent Training Program</p>
                                <p className="text-sm text-muted-foreground">In progress - 60% complete</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-2">
                              <X className="h-5 w-5 text-red-500 mt-0.5" />
                              <div>
                                <p className="font-medium">Documentation Compliance</p>
                                <p className="text-sm text-muted-foreground">Needs immediate attention</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline">Schedule Meeting</Button>
                        <Button>Send Feedback</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardFooter>
              </Card>
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Live Transaction Feed</CardTitle>
              <CardDescription>
                Real-time transaction monitoring across the city
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentTransactionsData.map((transaction) => (
                  <div 
                    key={transaction.id} 
                    className="flex items-center justify-between p-3 rounded-md border border-border"
                  >
                    <div className="flex items-center gap-3">
                      <Badge
                        variant={
                          transaction.type === 'deposit' ? 'default' : 'secondary'
                        }
                        className="w-20 flex justify-center"
                      >
                        {transaction.type}
                      </Badge>
                      <div>
                        <div className="flex items-center gap-1">
                          <p className="font-medium">Transaction #{transaction.id}</p>
                          <Badge
                            variant={
                              transaction.status === 'completed' ? 'outline' : 
                              transaction.status === 'pending' ? 'secondary' : 'destructive'
                            }
                            className="capitalize"
                          >
                            {transaction.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <span>Player: {transaction.player}</span>
                          <span>•</span>
                          <span>{transaction.time}</span>
                          <span>•</span>
                          <div className="flex items-center">
                            <MapPin className="h-3 w-3 mr-1" />
                            {transaction.area}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-lg">
                        {formatCurrency(transaction.amount)}
                      </span>
                      {transaction.status === 'pending' && (
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                            <X className="h-4 w-4" />
                          </Button>
                          <Button size="sm" className="h-8 w-8 p-0">
                            <Check className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                      {(transaction.status === 'completed' || transaction.status === 'failed') && (
                        <Button size="sm" variant="outline">
                          Details
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter>
              <div className="flex w-full justify-between">
                <Button variant="outline">View Transaction History</Button>
                <Button>Process Pending ({pendingTransactions})</Button>
              </div>
            </CardFooter>
          </Card>
          
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Transaction Approval Rate</CardTitle>
                <CardDescription>
                  Approval rates by area and transaction type
                </CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={areasPerformanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[50, 100]} />
                    <Tooltip formatter={(value, name) => [
                      `${value}%`,
                      name === 'deposits' ? 'Deposit Approval' : 'Withdrawal Approval'
                    ]} />
                    <Legend />
                    <Bar 
                      dataKey="growth" 
                      name="deposits" 
                      fill="#82ca9d" 
                      radius={[4, 4, 0, 0]} 
                    />
                    <Bar 
                      // Using a formula to generate fake withdrawal approval rates
                      dataKey={(data) => Math.min(98, 85 + data.growth)} 
                      name="withdrawals" 
                      fill="#8884d8" 
                      radius={[4, 4, 0, 0]} 
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Processing Time</CardTitle>
                <CardDescription>
                  Average transaction processing time by area
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {areasPerformanceData.map((area) => {
                    // Generate fake processing times based on area data
                    const depositTime = 5 + Math.floor(Math.random() * 7);
                    const withdrawalTime = 15 + Math.floor(Math.random() * 15);
                    
                    return (
                      <div key={`processing-${area.name}`} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{area.name}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-secondary/20 p-2 rounded-md">
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-muted-foreground">Deposits</span>
                              <Badge variant="outline" className="text-green-500">
                                {depositTime} min
                              </Badge>
                            </div>
                          </div>
                          <div className="bg-secondary/20 p-2 rounded-md">
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-muted-foreground">Withdrawals</span>
                              <Badge variant="outline" className="text-blue-500">
                                {withdrawalTime} min
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">View SLA Report</Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </Layout>
  );
}