import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { Transaction } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  ArrowRight, 
  Check, 
  X, 
  CircleDollarSign, 
  Zap, 
  Users, 
  TrendingUp, 
  Clock,
  MapPin,
  Send,
  FileText,
  Loader2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Redirect } from "wouter";

// Placeholder data
const dailyActivityData = [
  { hour: "8AM", deposits: 2, withdrawals: 1 },
  { hour: "9AM", deposits: 3, withdrawals: 2 },
  { hour: "10AM", deposits: 5, withdrawals: 3 },
  { hour: "11AM", deposits: 4, withdrawals: 3 },
  { hour: "12PM", deposits: 3, withdrawals: 4 },
  { hour: "1PM", deposits: 4, withdrawals: 3 },
  { hour: "2PM", deposits: 6, withdrawals: 2 },
  { hour: "3PM", deposits: 7, withdrawals: 4 },
  { hour: "4PM", deposits: 5, withdrawals: 5 },
  { hour: "5PM", deposits: 4, withdrawals: 6 },
  { hour: "6PM", deposits: 3, withdrawals: 4 },
  { hour: "7PM", deposits: 2, withdrawals: 3 },
];

const weeklyTrendData = [
  { day: "Mon", transactions: 21, players: 15 },
  { day: "Tue", transactions: 28, players: 18 },
  { day: "Wed", transactions: 32, players: 22 },
  { day: "Thu", transactions: 29, players: 20 },
  { day: "Fri", transactions: 35, players: 24 },
  { day: "Sat", transactions: 38, players: 26 },
  { day: "Sun", transactions: 30, players: 22 },
];

interface AgentItem {
  id: number;
  name: string;
  performance: number;
  transactionVolume: number;
  playerCount: number;
  location: string;
  status: 'active' | 'inactive';
  lastActive: string;
}

const agentsData: AgentItem[] = [
  { 
    id: 1, 
    name: "Kevin Zhang", 
    performance: 94, 
    transactionVolume: 12800, 
    playerCount: 48,
    location: "North Block",
    status: 'active',
    lastActive: '5 min ago'
  },
  { 
    id: 2, 
    name: "Rahul Mehta", 
    performance: 88, 
    transactionVolume: 10500, 
    playerCount: 42,
    location: "Central Square",
    status: 'active',
    lastActive: '2 min ago'
  },
  { 
    id: 3, 
    name: "Luis Gonzalez", 
    performance: 79, 
    transactionVolume: 8200, 
    playerCount: 36,
    location: "East Corner",
    status: 'inactive',
    lastActive: '2 hrs ago'
  },
  { 
    id: 4, 
    name: "Anna Petrov", 
    performance: 91, 
    transactionVolume: 11400, 
    playerCount: 45,
    location: "South Gate",
    status: 'active',
    lastActive: '12 min ago'
  },
  { 
    id: 5, 
    name: "Michael Li", 
    performance: 86, 
    transactionVolume: 9800, 
    playerCount: 39,
    location: "West End",
    status: 'active',
    lastActive: '8 min ago'
  },
];

interface PlayerItem {
  id: number;
  username: string;
  lastTransaction: string;
  transactionCount: number;
  totalVolume: number;
  status: 'active' | 'pending' | 'flagged';
}

const playersData: PlayerItem[] = [
  { 
    id: 1, 
    username: "Player8842", 
    lastTransaction: "10:25 AM", 
    transactionCount: 12, 
    totalVolume: 2500,
    status: 'active'
  },
  { 
    id: 2, 
    username: "Player5519", 
    lastTransaction: "10:18 AM", 
    transactionCount: 8, 
    totalVolume: 1800,
    status: 'active'
  },
  { 
    id: 3, 
    username: "Player3378", 
    lastTransaction: "10:05 AM", 
    transactionCount: 3, 
    totalVolume: 750,
    status: 'pending'
  },
  { 
    id: 4, 
    username: "Player7714", 
    lastTransaction: "9:58 AM", 
    transactionCount: 15, 
    totalVolume: 3200,
    status: 'active'
  },
  { 
    id: 5, 
    username: "Player2236", 
    lastTransaction: "9:45 AM", 
    transactionCount: 5, 
    totalVolume: 1100,
    status: 'flagged'
  },
  { 
    id: 6, 
    username: "Player6691", 
    lastTransaction: "9:32 AM", 
    transactionCount: 10, 
    totalVolume: 2200,
    status: 'active'
  },
  { 
    id: 7, 
    username: "Player1155", 
    lastTransaction: "9:20 AM", 
    transactionCount: 7, 
    totalVolume: 1600,
    status: 'active'
  },
  { 
    id: 8, 
    username: "Player9924", 
    lastTransaction: "9:12 AM", 
    transactionCount: 4, 
    totalVolume: 950,
    status: 'pending'
  },
];

interface TransactionRequestItem {
  id: number;
  player: string;
  agent: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  time: string;
  status: 'pending' | 'approved' | 'rejected';
}

const transactionRequestsData: TransactionRequestItem[] = [
  { 
    id: 4501, 
    player: "Player8842", 
    agent: "Kevin Zhang", 
    type: "deposit", 
    amount: 500, 
    time: "10:25 AM",
    status: 'pending'
  },
  { 
    id: 4502, 
    player: "Player5519", 
    agent: "Anna Petrov", 
    type: "withdrawal", 
    amount: 300, 
    time: "10:18 AM",
    status: 'pending'
  },
  { 
    id: 4503, 
    player: "Player3378", 
    agent: "Rahul Mehta", 
    type: "deposit", 
    amount: 250, 
    time: "10:05 AM",
    status: 'pending'
  },
  { 
    id: 4498, 
    player: "Player7714", 
    agent: "Michael Li", 
    type: "withdrawal", 
    amount: 400, 
    time: "9:58 AM",
    status: 'approved'
  },
  { 
    id: 4495, 
    player: "Player1155", 
    agent: "Kevin Zhang", 
    type: "deposit", 
    amount: 350, 
    time: "9:42 AM",
    status: 'approved'
  },
  { 
    id: 4494, 
    player: "Player6691", 
    agent: "Luis Gonzalez", 
    type: "withdrawal", 
    amount: 200, 
    time: "9:37 AM",
    status: 'rejected'
  },
];

export default function AreaManagerDashboard() {
  const { user } = useAuth();
  
  // Redirect if user is not an area manager
  if (user?.role !== "area_manager") {
    return <Redirect to="/" />;
  }
  
  // Define types for dashboard metrics
  interface AgentPerformance {
    id: number;
    name: string;
    email: string;
    contactNumber: string;
    transactionVolume: number;
    playerCount: number;
  }
  
  interface AreaDashboardMetrics {
    agentsPerformance: AgentPerformance[];
    totalDeposits: number;
    totalWithdrawals: number;
    totalTransactions: number;
    agentsCount: number;
    pendingTransactions: number;
  }
  
  // Fetch dashboard metrics
  const { data: dashboardMetrics = {} as AreaDashboardMetrics, isLoading: isLoadingMetrics } = useQuery<AreaDashboardMetrics>({
    queryKey: ["/api/dashboard-metrics"],
    enabled: !!user && user.role === "area_manager",
  });
  
  // Fetch transactions
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    enabled: !!user,
  });
  
  // Loading state
  if (isLoadingMetrics) {
    return (
      <Layout title="Area Manager Dashboard">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading dashboard data...</span>
        </div>
      </Layout>
    );
  }
  
  // Format real agent data from API or use defaults
  const realAgentsData = dashboardMetrics?.agentsPerformance || [];
  
  // Create formatted agents data with default values if needed
  const agentsForDisplay = realAgentsData.length > 0 
    ? realAgentsData.map((agent: AgentPerformance) => ({
        id: agent.id,
        name: agent.name,
        email: agent.email,
        contactNumber: agent.contactNumber,
        performance: Math.floor(Math.random() * 30) + 70, // placeholder metric
        transactionVolume: agent.transactionVolume || 0,
        playerCount: agent.playerCount || 0,
        location: "Area", // Would come from agent data
        status: 'active' as const,
        lastActive: 'Recently'
      }))
    : agentsData; // Fall back to placeholder if no real data
  
  // Calculate some metrics from real data where possible
  const pendingTxns = transactions.filter(t => t.status === "pending");
  const pendingRequests = pendingTxns.length;
  const todayDeposits = dashboardMetrics?.totalDeposits ? Math.floor(dashboardMetrics.totalDeposits / 100) : dailyActivityData.reduce((sum, item) => sum + item.deposits, 0);
  const todayWithdrawals = dashboardMetrics?.totalWithdrawals ? Math.floor(dashboardMetrics.totalWithdrawals / 100) : dailyActivityData.reduce((sum, item) => sum + item.withdrawals, 0);
  const activeAgents = dashboardMetrics?.agentsCount || agentsData.filter(agent => agent.status === 'active').length;
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };
  
  return (
    <Layout title="Area Manager Dashboard">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Today's Activity
            </CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayDeposits + todayWithdrawals}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <Badge variant="outline" className="mr-1">+{todayDeposits}</Badge> Deposits
              <Badge variant="outline" className="mx-1">-{todayWithdrawals}</Badge> Withdrawals
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Requests
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingRequests}</div>
            <p className="text-xs text-muted-foreground">
              Requiring your approval
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Agents
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeAgents}/{agentsForDisplay.length}</div>
            <p className="text-xs text-muted-foreground">
              Active / Total
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Player Activity
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{playersData.length}</div>
            <p className="text-xs text-muted-foreground">
              Active in your area today
            </p>
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="overview" className="mt-6">
        <TabsList>
          <TabsTrigger value="overview">Area Overview</TabsTrigger>
          <TabsTrigger value="agents">Agent Management</TabsTrigger>
          <TabsTrigger value="players">Player Activity</TabsTrigger>
          <TabsTrigger value="transactions">Transaction Approval</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Today's Transaction Activity</CardTitle>
              <CardDescription>
                Hourly transaction activity in your area
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={dailyActivityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="deposits" 
                    stroke="#8884d8" 
                    strokeWidth={2} 
                    name="Deposits" 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="withdrawals" 
                    stroke="#82ca9d" 
                    strokeWidth={2} 
                    name="Withdrawals" 
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Weekly Trends</CardTitle>
                <CardDescription>
                  Transaction volume and player activity
                </CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={weeklyTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="transactions" fill="#8884d8" name="Transactions" />
                    <Bar dataKey="players" fill="#82ca9d" name="Active Players" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Agent Performance</CardTitle>
                <CardDescription>
                  Top performing agents in your area
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {agentsData
                    .sort((a, b) => b.performance - a.performance)
                    .slice(0, 4)
                    .map((agent) => (
                      <div key={agent.id} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className={agent.status === 'active' ? 'text-green-500' : 'text-gray-400'}
                            >
                              {agent.status === 'active' ? 'Online' : 'Offline'}
                            </Badge>
                            <span className="font-medium">{agent.name}</span>
                          </div>
                          <span className={`font-medium ${
                            agent.performance > 90 ? 'text-green-500' : 
                            agent.performance > 85 ? 'text-blue-500' : 
                            agent.performance > 80 ? 'text-yellow-500' : 'text-red-500'
                          }`}>
                            {agent.performance}%
                          </span>
                        </div>
                        <Progress 
                          value={agent.performance} 
                          className={
                            agent.performance > 90 ? 'bg-green-100' : 
                            agent.performance > 85 ? 'bg-blue-100' : 
                            agent.performance > 80 ? 'bg-yellow-100' : 'bg-red-100'
                          }
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Vol: {formatCurrency(agent.transactionVolume)}</span>
                          <span>Players: {agent.playerCount}</span>
                        </div>
                      </div>
                    ))
                  }
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">View All Agents</Button>
              </CardFooter>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Recent Transaction Requests</CardTitle>
              <CardDescription>
                Latest transaction requests requiring your approval
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Player</TableHead>
                    <TableHead>Agent</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactionRequestsData.filter(req => req.status === 'pending').map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">{request.id}</TableCell>
                      <TableCell>{request.player}</TableCell>
                      <TableCell>{request.agent}</TableCell>
                      <TableCell>
                        <Badge
                          variant={request.type === 'deposit' ? 'default' : 'secondary'}
                          className="capitalize"
                        >
                          {request.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{formatCurrency(request.amount)}</TableCell>
                      <TableCell>{request.time}</TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className="capitalize"
                        >
                          {request.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-1">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <X className="h-4 w-4 text-red-500" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Check className="h-4 w-4 text-green-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter>
              <div className="flex justify-between w-full">
                <Button variant="outline">View All Transactions</Button>
                <Button>Approve Selected</Button>
              </div>
            </CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="agents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Agent Management</CardTitle>
              <CardDescription>
                Manage and monitor your team of agents
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Agent</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Players</TableHead>
                    <TableHead>Transaction Volume</TableHead>
                    <TableHead>Performance</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {agentsForDisplay.map((agent) => (
                    <TableRow key={agent.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs">
                              {agent.name.split(' ').map((name: string) => name[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{agent.name}</p>
                            <p className="text-xs text-muted-foreground">Last active: {agent.lastActive}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <MapPin className="h-3.5 w-3.5 mr-1 text-muted-foreground" />
                          {agent.location}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={agent.status === 'active' ? 'outline' : 'secondary'}
                          className={agent.status === 'active' ? 'text-green-400' : 'text-slate-400'}
                        >
                          {agent.status === 'active' ? 'Online' : 'Offline'}
                        </Badge>
                      </TableCell>
                      <TableCell>{agent.playerCount}</TableCell>
                      <TableCell>{formatCurrency(agent.transactionVolume)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={
                            agent.performance > 90 ? 'text-green-500' : 
                            agent.performance > 85 ? 'text-blue-500' : 
                            agent.performance > 80 ? 'text-yellow-500' : 'text-red-500'
                          }>
                            {agent.performance}%
                          </span>
                          <Progress 
                            value={agent.performance} 
                            className={`h-2 w-16 ${
                              agent.performance > 90 ? 'bg-green-100' : 
                              agent.performance > 85 ? 'bg-blue-100' : 
                              agent.performance > 80 ? 'bg-yellow-100' : 'bg-red-100'
                            }`}
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-1">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <Send className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Message Agent</DialogTitle>
                                <DialogDescription>
                                  Send a direct message to {agent.name}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                  <Input placeholder="Subject" />
                                  <Textarea 
                                    placeholder="Your message..." 
                                    className="min-h-[120px]"
                                  />
                                </div>
                              </div>
                              <div className="flex justify-end gap-2">
                                <Button variant="outline">Cancel</Button>
                                <Button>Send Message</Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <FileText className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Agent Performance Report</DialogTitle>
                                <DialogDescription>
                                  {agent.name} - {agent.location}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4 py-2">
                                <div className="space-y-2">
                                  <div className="flex justify-between items-center">
                                    <h3 className="font-medium">Overall Performance</h3>
                                    <Badge
                                      variant="outline"
                                      className={
                                        agent.performance > 90 ? 'text-green-500' : 
                                        agent.performance > 85 ? 'text-blue-500' : 
                                        agent.performance > 80 ? 'text-yellow-500' : 'text-red-500'
                                      }
                                    >
                                      {agent.performance}%
                                    </Badge>
                                  </div>
                                  <Progress 
                                    value={agent.performance} 
                                    className={
                                      agent.performance > 90 ? 'bg-green-100' : 
                                      agent.performance > 85 ? 'bg-blue-100' : 
                                      agent.performance > 80 ? 'bg-yellow-100' : 'bg-red-100'
                                    }
                                  />
                                </div>
                                
                                <div className="grid grid-cols-2 gap-2">
                                  <div className="bg-secondary/20 p-3 rounded-md">
                                    <p className="text-sm text-muted-foreground">Transaction Volume</p>
                                    <p className="text-lg font-semibold">{formatCurrency(agent.transactionVolume)}</p>
                                  </div>
                                  <div className="bg-secondary/20 p-3 rounded-md">
                                    <p className="text-sm text-muted-foreground">Player Count</p>
                                    <p className="text-lg font-semibold">{agent.playerCount}</p>
                                  </div>
                                  <div className="bg-secondary/20 p-3 rounded-md">
                                    <p className="text-sm text-muted-foreground">Transaction Approval Rate</p>
                                    <p className="text-lg font-semibold">
                                      {95 + Math.floor(Math.random() * 5)}%
                                    </p>
                                  </div>
                                  <div className="bg-secondary/20 p-3 rounded-md">
                                    <p className="text-sm text-muted-foreground">Response Time</p>
                                    <p className="text-lg font-semibold">
                                      {2 + Math.floor(Math.random() * 4)} min
                                    </p>
                                  </div>
                                </div>
                                
                                <div className="space-y-2">
                                  <h3 className="font-medium">Performance Details</h3>
                                  <div className="space-y-2">
                                    <div className="flex justify-between items-center">
                                      <span>Player Acquisition</span>
                                      <Badge variant="outline">
                                        {80 + Math.floor(Math.random() * 20)}%
                                      </Badge>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span>Transaction Processing</span>
                                      <Badge variant="outline">
                                        {85 + Math.floor(Math.random() * 15)}%
                                      </Badge>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span>Documentation Quality</span>
                                      <Badge variant="outline">
                                        {75 + Math.floor(Math.random() * 25)}%
                                      </Badge>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span>Customer Satisfaction</span>
                                      <Badge variant="outline">
                                        {85 + Math.floor(Math.random() * 15)}%
                                      </Badge>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="flex justify-end gap-2">
                                <Button variant="outline">Download Report</Button>
                                <Button>Provide Feedback</Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                          <Button variant="ghost" size="sm" className="h-8 p-0 px-2">
                            Details <ArrowRight className="h-4 w-4 ml-1" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter>
              <div className="flex w-full justify-between">
                <div className="flex gap-2">
                  <Button variant="outline">Message All</Button>
                  <Button variant="outline">Schedule Meeting</Button>
                </div>
                <Button>Add New Agent</Button>
              </div>
            </CardFooter>
          </Card>
          
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Agent Training</CardTitle>
                <CardDescription>
                  Training progress and certification status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {agentsData.map((agent, index) => {
                    // Generate fake training data
                    const modules = ["Onboarding", "Compliance", "Transaction Processing", "Customer Service", "Security"];
                    const progress = Math.min(100, 60 + Math.floor(Math.random() * 40));
                    const currentModule = modules[Math.min(modules.length - 1, Math.floor(progress / 20))];
                    
                    return (
                      <div key={`training-${agent.id}`} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{agent.name}</span>
                          <span className="text-sm text-muted-foreground">
                            {currentModule} ({progress}%)
                          </span>
                        </div>
                        <Progress value={progress} />
                        <div className="flex justify-end">
                          <Button variant="ghost" size="sm" className="h-6 text-xs">
                            View Training Record
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">Training Dashboard</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Agent Feedback</CardTitle>
                <CardDescription>
                  Recent feedback and performance reviews
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {agentsData.slice(0, 3).map((agent, index) => {
                    // Generate fake feedback data
                    const feedbackTypes = ["Performance Review", "Customer Feedback", "Training Assessment"];
                    const ratings = ["Excellent", "Good", "Satisfactory", "Needs Improvement"];
                    const dates = ["Yesterday", "2 days ago", "Last week", "2 weeks ago"];
                    
                    return (
                      <div key={`feedback-${agent.id}`} className="bg-secondary/20 p-3 rounded-md">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-medium">{agent.name}</span>
                          <Badge variant="outline">{feedbackTypes[index % feedbackTypes.length]}</Badge>
                        </div>
                        <p className="text-sm mb-2">
                          Rating: <span className="font-medium">{ratings[Math.min(3, index)]}</span> - {dates[index % dates.length]}
                        </p>
                        <p className="text-sm text-muted-foreground italic">
                          {index === 0 ? (
                            "Excellent transaction processing skills. Very responsive to customer needs."
                          ) : index === 1 ? (
                            "Good overall performance. Could improve documentation quality."
                          ) : (
                            "Meeting expectations. Additional training recommended for complex transactions."
                          )}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">Feedback Dashboard</Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="players" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Player Activity</CardTitle>
              <CardDescription>
                Recent player activity in your area
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Player ID</TableHead>
                    <TableHead>Last Transaction</TableHead>
                    <TableHead>Transaction Count</TableHead>
                    <TableHead>Total Volume</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {playersData.map((player) => (
                    <TableRow key={player.id}>
                      <TableCell className="font-medium">{player.username}</TableCell>
                      <TableCell>{player.lastTransaction}</TableCell>
                      <TableCell>{player.transactionCount}</TableCell>
                      <TableCell>{formatCurrency(player.totalVolume)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            player.status === 'active' ? 'outline' : 
                            player.status === 'pending' ? 'secondary' : 'destructive'
                          }
                          className={
                            player.status === 'active' ? 'text-green-500' : 
                            player.status === 'pending' ? 'text-yellow-500' : 'text-red-500'
                          }
                        >
                          {player.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm">View</Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Player Profile</DialogTitle>
                              <DialogDescription>
                                Details for {player.username}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-2">
                              <div className="grid grid-cols-2 gap-2">
                                <div className="bg-secondary/20 p-3 rounded-md">
                                  <p className="text-sm text-muted-foreground">Transaction Count</p>
                                  <p className="text-lg font-semibold">{player.transactionCount}</p>
                                </div>
                                <div className="bg-secondary/20 p-3 rounded-md">
                                  <p className="text-sm text-muted-foreground">Total Volume</p>
                                  <p className="text-lg font-semibold">{formatCurrency(player.totalVolume)}</p>
                                </div>
                                <div className="bg-secondary/20 p-3 rounded-md">
                                  <p className="text-sm text-muted-foreground">Last Transaction</p>
                                  <p className="text-lg font-semibold">{player.lastTransaction}</p>
                                </div>
                                <div className="bg-secondary/20 p-3 rounded-md">
                                  <p className="text-sm text-muted-foreground">Status</p>
                                  <p className="text-lg font-semibold capitalize">{player.status}</p>
                                </div>
                              </div>
                              
                              <div className="bg-secondary/20 p-3 rounded-md">
                                <h3 className="font-medium mb-2">Transaction History</h3>
                                <div className="space-y-2">
                                  {[...Array(3)].map((_, i) => {
                                    const isDeposit = Math.random() > 0.5;
                                    const amount = 100 + Math.floor(Math.random() * 500);
                                    const time = new Date();
                                    time.setHours(time.getHours() - i);
                                    
                                    return (
                                      <div key={i} className="flex justify-between text-sm">
                                        <div className="flex items-center gap-2">
                                          <Badge
                                            variant={isDeposit ? 'default' : 'secondary'}
                                            className="capitalize text-xs"
                                          >
                                            {isDeposit ? 'deposit' : 'withdrawal'}
                                          </Badge>
                                          <span className="text-muted-foreground">
                                            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                          </span>
                                        </div>
                                        <span className="font-medium">
                                          {formatCurrency(amount)}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                              
                              <div className="bg-secondary/20 p-3 rounded-md">
                                <h3 className="font-medium mb-2">Assigned Agent</h3>
                                <div className="flex items-center gap-2">
                                  <Avatar className="h-8 w-8">
                                    <AvatarFallback className="text-xs">
                                      {agentsData[player.id % agentsData.length].name.split(' ').map(name => name[0]).join('')}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <p className="font-medium">{agentsData[player.id % agentsData.length].name}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {agentsData[player.id % agentsData.length].location}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="flex justify-end gap-2">
                              <Button variant="outline">Contact Player</Button>
                              <Button>Transaction History</Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter>
              <div className="flex w-full justify-between">
                <Button variant="outline">View All Players</Button>
                <Button>Player Analytics</Button>
              </div>
            </CardFooter>
          </Card>
          
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Player Acquisition</CardTitle>
                <CardDescription>
                  New player registrations by agent
                </CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={agentsData.map(agent => ({
                    name: agent.name,
                    newPlayers: Math.ceil(agent.playerCount * 0.2 + Math.random() * 5)
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="newPlayers" fill="#8884d8" name="New Players" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">Launch Acquisition Campaign</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Player Support</CardTitle>
                <CardDescription>
                  Recent player issues and inquiries
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[...Array(4)].map((_, i) => {
                    const player = playersData[i % playersData.length];
                    const issueTypes = ["Account Verification", "Transaction Issue", "Password Reset", "General Inquiry"];
                    const statuses = ["Open", "In Progress", "Resolved", "Waiting"];
                    const times = ["30 min ago", "1 hour ago", "2 hours ago", "Yesterday"];
                    
                    return (
                      <div key={`issue-${i}`} className="border border-border p-3 rounded-md">
                        <div className="flex justify-between items-center mb-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{player.username}</span>
                            <Badge variant="outline">{issueTypes[i % issueTypes.length]}</Badge>
                          </div>
                          <Badge
                            variant={
                              statuses[i % statuses.length] === 'Resolved' ? 'outline' :
                              statuses[i % statuses.length] === 'Open' ? 'destructive' :
                              'secondary'
                            }
                            className={
                              statuses[i % statuses.length] === 'Resolved' ? 'text-green-500' :
                              statuses[i % statuses.length] === 'Open' ? 'text-red-500' :
                              'text-yellow-500'
                            }
                          >
                            {statuses[i % statuses.length]}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {i === 0 ? (
                            "Player is having trouble with their recent deposit transaction."
                          ) : i === 1 ? (
                            "Request for account verification to increase withdrawal limits."
                          ) : i === 2 ? (
                            "General inquiry about the rebate program and eligibility."
                          ) : (
                            "Player needs assistance with password reset and account access."
                          )}
                        </p>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-muted-foreground">Reported: {times[i % times.length]}</span>
                          <span className="text-muted-foreground">
                            Assigned to: {agentsData[i % agentsData.length].name}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">View Support Dashboard</Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Transaction Approval Queue</CardTitle>
              <CardDescription>
                Pending transactions requiring your approval
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Player</TableHead>
                    <TableHead>Agent</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactionRequestsData.filter(req => req.status === 'pending').map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">{request.id}</TableCell>
                      <TableCell>{request.player}</TableCell>
                      <TableCell>{request.agent}</TableCell>
                      <TableCell>
                        <Badge
                          variant={request.type === 'deposit' ? 'default' : 'secondary'}
                          className="capitalize"
                        >
                          {request.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{formatCurrency(request.amount)}</TableCell>
                      <TableCell>{request.time}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm">Details</Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Transaction Details</DialogTitle>
                                <DialogDescription>
                                  Transaction #{request.id} - {request.type}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4 py-2">
                                <div className="grid grid-cols-2 gap-2">
                                  <div className="bg-secondary/20 p-3 rounded-md">
                                    <p className="text-sm text-muted-foreground">Player</p>
                                    <p className="text-lg font-semibold">{request.player}</p>
                                  </div>
                                  <div className="bg-secondary/20 p-3 rounded-md">
                                    <p className="text-sm text-muted-foreground">Agent</p>
                                    <p className="text-lg font-semibold">{request.agent}</p>
                                  </div>
                                  <div className="bg-secondary/20 p-3 rounded-md">
                                    <p className="text-sm text-muted-foreground">Amount</p>
                                    <p className="text-lg font-semibold">{formatCurrency(request.amount)}</p>
                                  </div>
                                  <div className="bg-secondary/20 p-3 rounded-md">
                                    <p className="text-sm text-muted-foreground">Time</p>
                                    <p className="text-lg font-semibold">{request.time}</p>
                                  </div>
                                </div>
                                
                                <div className="bg-secondary/20 p-3 rounded-md">
                                  <h3 className="font-medium mb-2">Transaction Notes</h3>
                                  <p className="text-sm text-muted-foreground">
                                    {request.type === 'deposit' ? (
                                      "Player submitted deposit via bank transfer. Receipt has been verified by agent."
                                    ) : (
                                      "Player requesting withdrawal to registered bank account. All verification checks passed."
                                    )}
                                  </p>
                                </div>
                                
                                <div className="bg-secondary/20 p-3 rounded-md">
                                  <h3 className="font-medium mb-2">Verification Status</h3>
                                  <div className="space-y-2">
                                    <div className="flex justify-between items-center">
                                      <span>Identity Verification</span>
                                      <Badge variant="outline" className="text-green-500">Verified</Badge>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span>Source of Funds</span>
                                      <Badge variant="outline" className="text-green-500">Verified</Badge>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span>Bank Account</span>
                                      <Badge variant="outline" className="text-green-500">Verified</Badge>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span>Transaction Limits</span>
                                      <Badge variant="outline" className="text-green-500">Within Limits</Badge>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="flex justify-end gap-2">
                                <Button variant="destructive">Reject</Button>
                                <Button>Approve</Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                          <Button variant="ghost" size="sm" className="h-9 w-9 p-0">
                            <X className="h-4 w-4 text-red-500" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-9 w-9 p-0">
                            <Check className="h-4 w-4 text-green-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter>
              <div className="flex w-full justify-between">
                <Button variant="outline">Reject All</Button>
                <Button>Approve All</Button>
              </div>
            </CardFooter>
          </Card>
          
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>
                  Recently processed transactions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {transactionRequestsData.filter(req => req.status !== 'pending').map((transaction) => (
                    <div 
                      key={transaction.id} 
                      className="flex items-center justify-between p-2 rounded-md hover:bg-secondary/10"
                    >
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={transaction.type === 'deposit' ? 'default' : 'secondary'}
                          className="capitalize w-20 flex justify-center"
                        >
                          {transaction.type}
                        </Badge>
                        <div className="text-sm">
                          <p className="font-medium">{transaction.player}</p>
                          <p className="text-xs text-muted-foreground">{transaction.time} • {transaction.agent}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{formatCurrency(transaction.amount)}</span>
                        <Badge
                          variant={transaction.status === 'approved' ? 'outline' : 'destructive'}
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
                <Button variant="outline" className="w-full">View Transaction History</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Transaction Analytics</CardTitle>
                <CardDescription>
                  Transaction approval statistics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium">Today's Approval Rate</h3>
                    <div className="flex items-center gap-2">
                      <Progress value={94} className="h-2 flex-1" />
                      <span className="text-sm font-medium">94%</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-secondary/20 p-3 rounded-md">
                      <p className="text-sm text-muted-foreground">Avg. Deposit Time</p>
                      <p className="text-lg font-semibold">8 min</p>
                    </div>
                    <div className="bg-secondary/20 p-3 rounded-md">
                      <p className="text-sm text-muted-foreground">Avg. Withdrawal Time</p>
                      <p className="text-lg font-semibold">22 min</p>
                    </div>
                    <div className="bg-secondary/20 p-3 rounded-md">
                      <p className="text-sm text-muted-foreground">Approval Rate</p>
                      <p className="text-lg font-semibold">94%</p>
                    </div>
                    <div className="bg-secondary/20 p-3 rounded-md">
                      <p className="text-sm text-muted-foreground">Rejection Rate</p>
                      <p className="text-lg font-semibold">6%</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium">Rejection Reasons</h3>
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-sm">
                        <span>Incomplete Documentation</span>
                        <span>42%</span>
                      </div>
                      <Progress value={42} className="h-1.5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-sm">
                        <span>Verification Failed</span>
                        <span>28%</span>
                      </div>
                      <Progress value={28} className="h-1.5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-sm">
                        <span>Limit Exceeded</span>
                        <span>18%</span>
                      </div>
                      <Progress value={18} className="h-1.5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-sm">
                        <span>Other Reasons</span>
                        <span>12%</span>
                      </div>
                      <Progress value={12} className="h-1.5" />
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">Detailed Analytics</Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </Layout>
  );
}