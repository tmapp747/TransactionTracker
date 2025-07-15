import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { Transaction } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  ArrowRight, 
  CircleDollarSign, 
  Users, 
  TrendingUp, 
  Activity,
  FileText,
  Upload,
  Download,
  Clock,
  UserPlus,
  CheckCircle,
  XCircle,
  HelpCircle,
  Percent
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Redirect } from "wouter";

// Placeholder data
interface PlayerItem {
  id: number;
  username: string;
  fullName: string;
  registrationDate: string;
  lastTransaction: string;
  status: 'Active' | 'Inactive' | 'Pending';
  transactionCount: number;
  totalVolume: number;
}

const playersData: PlayerItem[] = [
  { 
    id: 1, 
    username: "Player5501", 
    fullName: "John Smith",
    registrationDate: "2 weeks ago",
    lastTransaction: "10:25 AM", 
    status: 'Active',
    transactionCount: 12, 
    totalVolume: 2500
  },
  { 
    id: 2, 
    username: "Player6723", 
    fullName: "Maria Garcia",
    registrationDate: "3 days ago",
    lastTransaction: "10:18 AM", 
    status: 'Active',
    transactionCount: 8, 
    totalVolume: 1800
  },
  { 
    id: 3, 
    username: "Player8832", 
    fullName: "Wei Chen",
    registrationDate: "1 month ago",
    lastTransaction: "9:55 AM", 
    status: 'Active',
    transactionCount: 22, 
    totalVolume: 4500
  },
  { 
    id: 4, 
    username: "Player3391", 
    fullName: "Aisha Khan",
    registrationDate: "1 week ago",
    lastTransaction: "9:40 AM", 
    status: 'Inactive',
    transactionCount: 5, 
    totalVolume: 1200
  },
  { 
    id: 5, 
    username: "Player1155", 
    fullName: "Roberto Fernandez",
    registrationDate: "2 months ago",
    lastTransaction: "Yesterday", 
    status: 'Active',
    transactionCount: 30, 
    totalVolume: 6200
  },
  { 
    id: 6, 
    username: "Player4482", 
    fullName: "Sarah Johnson",
    registrationDate: "5 days ago",
    lastTransaction: "Yesterday", 
    status: 'Pending',
    transactionCount: 3, 
    totalVolume: 750
  },
];

interface TransactionItem {
  id: number;
  player: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  status: 'pending' | 'completed' | 'rejected';
  time: string;
  receiptProvided: boolean;
}

const transactionsData: TransactionItem[] = [
  { 
    id: 5501, 
    player: "Player5501", 
    type: "deposit", 
    amount: 500, 
    status: "completed", 
    time: "10:25 AM",
    receiptProvided: true 
  },
  { 
    id: 5502, 
    player: "Player6723", 
    type: "withdrawal", 
    amount: 300, 
    status: "pending", 
    time: "10:18 AM",
    receiptProvided: false
  },
  { 
    id: 5503, 
    player: "Player8832", 
    type: "deposit", 
    amount: 750, 
    status: "completed", 
    time: "9:55 AM",
    receiptProvided: true
  },
  { 
    id: 5504, 
    player: "Player3391", 
    type: "withdrawal", 
    amount: 200, 
    status: "rejected", 
    time: "9:40 AM",
    receiptProvided: false
  },
  { 
    id: 5505, 
    player: "Player1155", 
    type: "deposit", 
    amount: 1000, 
    status: "completed", 
    time: "Yesterday",
    receiptProvided: true
  },
  { 
    id: 5506, 
    player: "Player4482", 
    type: "deposit", 
    amount: 250, 
    status: "pending", 
    time: "Yesterday",
    receiptProvided: true
  },
];

interface CommissionItem {
  id: number;
  date: string;
  type: string;
  amount: number;
  status: 'Pending' | 'Paid';
  relatedTransactions: number;
}

const commissionsData: CommissionItem[] = [
  { 
    id: 1, 
    date: "This week", 
    type: "Player Deposits", 
    amount: 125, 
    status: 'Pending',
    relatedTransactions: 5
  },
  { 
    id: 2, 
    date: "Last week", 
    type: "Player Acquisitions", 
    amount: 75, 
    status: 'Paid',
    relatedTransactions: 3
  },
  { 
    id: 3, 
    date: "This month", 
    type: "Player Retention", 
    amount: 50, 
    status: 'Pending',
    relatedTransactions: 8
  },
  { 
    id: 4, 
    date: "Last month", 
    type: "Total Volume", 
    amount: 200, 
    status: 'Paid',
    relatedTransactions: 25
  },
];

export default function AgentDashboard() {
  const { user } = useAuth();
  
  // Redirect if user is not an agent
  if (user?.role !== "agent") {
    return <Redirect to="/" />;
  }
  
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    enabled: !!user,
  });
  
  // Calculate some metrics
  const totalPlayers = playersData.length;
  const activePlayers = playersData.filter(p => p.status === 'Active').length;
  const pendingTransactions = transactionsData.filter(t => t.status === 'pending').length;
  const totalEarnings = commissionsData.reduce((sum, item) => sum + item.amount, 0);
  const depositCount = transactionsData.filter(t => t.type === 'deposit').length;
  const withdrawalCount = transactionsData.filter(t => t.type === 'withdrawal').length;
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };
  
  return (
    <Layout title="Agent Dashboard">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Your Players
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPlayers}</div>
            <p className="text-xs text-muted-foreground">
              {activePlayers} active players
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Transactions
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{depositCount + withdrawalCount}</div>
            <p className="text-xs text-muted-foreground">
              {pendingTransactions} pending approval
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Commissions
            </CardTitle>
            <CircleDollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalEarnings)}</div>
            <p className="text-xs text-muted-foreground">
              This month: {formatCurrency(commissionsData.filter(c => c.date.includes('This month')).reduce((sum, item) => sum + item.amount, 0))}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Performance
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87%</div>
            <div className="mt-2 h-2 w-full bg-secondary rounded">
              <div className="h-full bg-primary rounded" style={{ width: '87%' }}></div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="players" className="mt-6">
        <TabsList>
          <TabsTrigger value="players">Players</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="commissions">Commissions</TabsTrigger>
          <TabsTrigger value="tools">Tools</TabsTrigger>
        </TabsList>
        
        <TabsContent value="players" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Your Players</h2>
            <Dialog>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="mr-2 h-4 w-4" /> Add New Player
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Player</DialogTitle>
                  <DialogDescription>
                    Register a new player under your agent account
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium">Personal Information</h3>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-sm" htmlFor="firstName">First Name</label>
                        <Input id="firstName" placeholder="First Name" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-sm" htmlFor="lastName">Last Name</label>
                        <Input id="lastName" placeholder="Last Name" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm" htmlFor="email">Email</label>
                      <Input id="email" placeholder="player@example.com" type="email" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm" htmlFor="phone">Phone Number</label>
                      <Input id="phone" placeholder="Phone Number" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium">Account Information</h3>
                    <div className="space-y-1">
                      <label className="text-sm" htmlFor="username">Username</label>
                      <Input id="username" placeholder="Select a username" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm" htmlFor="password">Password</label>
                      <Input id="password" type="password" placeholder="Create a password" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium">Verification Documents</h3>
                    <div className="space-y-1">
                      <label className="text-sm" htmlFor="idDocument">ID Document</label>
                      <div className="flex gap-2">
                        <Input id="idDocument" type="file" className="flex-1" />
                        <Button variant="outline" size="sm">
                          <Upload className="h-4 w-4 mr-1" /> Upload
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">Upload a government-issued ID (passport, driver's license, etc.)</p>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline">Cancel</Button>
                  <Button>Register Player</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Transactions</TableHead>
                    <TableHead>Volume</TableHead>
                    <TableHead>Last Activity</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {playersData.map((player) => (
                    <TableRow key={player.id}>
                      <TableCell className="font-medium">{player.username}</TableCell>
                      <TableCell>{player.fullName}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            player.status === 'Active' ? 'outline' : 
                            player.status === 'Pending' ? 'secondary' : 'default'
                          }
                          className={
                            player.status === 'Active' ? 'text-green-400' : 
                            player.status === 'Pending' ? 'text-yellow-400' : 'text-slate-400'
                          }
                        >
                          {player.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{player.transactionCount}</TableCell>
                      <TableCell>{formatCurrency(player.totalVolume)}</TableCell>
                      <TableCell>{player.lastTransaction}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm">Profile</Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-lg">
                              <DialogHeader>
                                <DialogTitle>Player Profile</DialogTitle>
                                <DialogDescription>
                                  Detailed information about {player.username}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="grid grid-cols-[1fr_2fr] gap-4">
                                <div className="flex flex-col items-center justify-start space-y-2">
                                  <Avatar className="h-24 w-24">
                                    <AvatarFallback className="text-2xl">
                                      {player.fullName.split(' ').map(name => name[0]).join('')}
                                    </AvatarFallback>
                                  </Avatar>
                                  <h3 className="font-medium text-center">{player.fullName}</h3>
                                  <Badge
                                    variant={
                                      player.status === 'Active' ? 'outline' : 
                                      player.status === 'Pending' ? 'secondary' : 'default'
                                    }
                                    className={
                                      player.status === 'Active' ? 'text-green-400' : 
                                      player.status === 'Pending' ? 'text-yellow-400' : 'text-slate-400'
                                    }
                                  >
                                    {player.status}
                                  </Badge>
                                  <p className="text-xs text-muted-foreground">
                                    Registered {player.registrationDate}
                                  </p>
                                </div>
                                
                                <div className="space-y-4">
                                  <div className="space-y-2">
                                    <h3 className="text-sm font-medium">Player Information</h3>
                                    <div className="grid grid-cols-2 gap-2">
                                      <div className="bg-secondary/20 p-2 rounded-md">
                                        <p className="text-xs text-muted-foreground">Username</p>
                                        <p className="text-sm font-medium">{player.username}</p>
                                      </div>
                                      <div className="bg-secondary/20 p-2 rounded-md">
                                        <p className="text-xs text-muted-foreground">Last Activity</p>
                                        <p className="text-sm font-medium">{player.lastTransaction}</p>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="space-y-2">
                                    <h3 className="text-sm font-medium">Transaction History</h3>
                                    <div className="grid grid-cols-2 gap-2">
                                      <div className="bg-secondary/20 p-2 rounded-md">
                                        <p className="text-xs text-muted-foreground">Total Transactions</p>
                                        <p className="text-sm font-medium">{player.transactionCount}</p>
                                      </div>
                                      <div className="bg-secondary/20 p-2 rounded-md">
                                        <p className="text-xs text-muted-foreground">Total Volume</p>
                                        <p className="text-sm font-medium">{formatCurrency(player.totalVolume)}</p>
                                      </div>
                                      <div className="bg-secondary/20 p-2 rounded-md">
                                        <p className="text-xs text-muted-foreground">Deposits</p>
                                        <p className="text-sm font-medium">
                                          {Math.ceil(player.transactionCount * 0.6)}
                                        </p>
                                      </div>
                                      <div className="bg-secondary/20 p-2 rounded-md">
                                        <p className="text-xs text-muted-foreground">Withdrawals</p>
                                        <p className="text-sm font-medium">
                                          {Math.floor(player.transactionCount * 0.4)}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="space-y-2">
                                    <h3 className="text-sm font-medium">Verification Status</h3>
                                    <div className="space-y-1.5">
                                      <div className="flex justify-between items-center">
                                        <div className="flex items-center">
                                          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                                          <span>Identity Verified</span>
                                        </div>
                                        <Badge variant="outline" className="text-green-500">Complete</Badge>
                                      </div>
                                      <div className="flex justify-between items-center">
                                        <div className="flex items-center">
                                          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                                          <span>Phone Verified</span>
                                        </div>
                                        <Badge variant="outline" className="text-green-500">Complete</Badge>
                                      </div>
                                      {player.status === 'Pending' ? (
                                        <div className="flex justify-between items-center">
                                          <div className="flex items-center">
                                            <HelpCircle className="h-4 w-4 text-yellow-500 mr-2" />
                                            <span>Bank Account</span>
                                          </div>
                                          <Badge variant="secondary">Pending</Badge>
                                        </div>
                                      ) : (
                                        <div className="flex justify-between items-center">
                                          <div className="flex items-center">
                                            <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                                            <span>Bank Account</span>
                                          </div>
                                          <Badge variant="outline" className="text-green-500">Complete</Badge>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="mt-4 flex justify-between">
                                <Button variant="outline">
                                  <FileText className="h-4 w-4 mr-2" /> Transaction History
                                </Button>
                                <div className="space-x-2">
                                  <Button variant="outline">
                                    Edit Profile
                                  </Button>
                                  <Button>
                                    New Transaction
                                  </Button>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                          <Button variant="outline" size="sm">History</Button>
                          <Button size="sm">Transact</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="flex justify-between mt-2">
              <div className="text-sm text-muted-foreground">
                Showing <strong>{playersData.length}</strong> of <strong>{playersData.length}</strong> players
              </div>
              <div className="space-x-2">
                <Button variant="outline" size="sm" disabled>Previous</Button>
                <Button variant="outline" size="sm" disabled>Next</Button>
              </div>
            </CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="transactions" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Recent Transactions</h2>
            <div className="space-x-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Upload className="mr-2 h-4 w-4" /> New Deposit
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Deposit Transaction</DialogTitle>
                    <DialogDescription>
                      Process a new deposit for a player
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="player">Select Player</label>
                      <select 
                        id="player" 
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="">Select a player</option>
                        {playersData.map((player) => (
                          <option key={player.id} value={player.id}>
                            {player.username} ({player.fullName})
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="amount">Amount</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                        <Input id="amount" type="number" className="pl-7" placeholder="0.00" />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="paymentMethod">Payment Method</label>
                      <select 
                        id="paymentMethod" 
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="">Select payment method</option>
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="cash">Cash</option>
                        <option value="e_wallet">E-Wallet</option>
                      </select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="receipt">Receipt Image</label>
                      <div className="flex gap-2">
                        <Input id="receipt" type="file" className="flex-1" />
                        <Button variant="outline" size="sm">Upload</Button>
                      </div>
                      <p className="text-xs text-muted-foreground">Upload a screenshot or photo of the payment receipt</p>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="notes">Notes</label>
                      <Textarea id="notes" placeholder="Add any relevant transaction notes here..." />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline">Cancel</Button>
                    <Button>Submit Deposit</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Download className="mr-2 h-4 w-4" /> New Withdrawal
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Withdrawal Request</DialogTitle>
                    <DialogDescription>
                      Process a new withdrawal for a player
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="withdrawPlayer">Select Player</label>
                      <select 
                        id="withdrawPlayer" 
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="">Select a player</option>
                        {playersData.map((player) => (
                          <option key={player.id} value={player.id}>
                            {player.username} ({player.fullName})
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="withdrawAmount">Amount</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                        <Input id="withdrawAmount" type="number" className="pl-7" placeholder="0.00" />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="withdrawMethod">Withdrawal Method</label>
                      <select 
                        id="withdrawMethod" 
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="">Select withdrawal method</option>
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="cash">Cash</option>
                        <option value="e_wallet">E-Wallet</option>
                      </select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="bankAccount">Bank Account</label>
                      <select 
                        id="bankAccount" 
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="">Select bank account</option>
                        <option value="1">BDO - ****6789</option>
                        <option value="2">BPI - ****4321</option>
                        <option value="3">GCash - ****5678</option>
                        <option value="4">Maya - ****9012</option>
                      </select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="withdrawNotes">Notes</label>
                      <Textarea id="withdrawNotes" placeholder="Add any relevant withdrawal notes here..." />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline">Cancel</Button>
                    <Button>Submit Withdrawal</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              
              <Button>
                <Clock className="mr-2 h-4 w-4" /> Pending Requests
              </Button>
            </div>
          </div>
          
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Player</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Receipt</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactionsData.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-medium">{transaction.id}</TableCell>
                      <TableCell>{transaction.player}</TableCell>
                      <TableCell>
                        <Badge
                          variant={transaction.type === 'deposit' ? 'default' : 'secondary'}
                          className="capitalize"
                        >
                          {transaction.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{formatCurrency(transaction.amount)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            transaction.status === 'completed' ? 'outline' : 
                            transaction.status === 'pending' ? 'secondary' : 'destructive'
                          }
                          className={
                            transaction.status === 'completed' ? 'text-green-500' : 
                            transaction.status === 'pending' ? 'text-yellow-500' : 'text-red-500'
                          }
                        >
                          {transaction.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{transaction.time}</TableCell>
                      <TableCell>
                        {transaction.receiptProvided ? (
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          </Button>
                        ) : (
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <XCircle className="h-4 w-4 text-red-500" />
                          </Button>
                        )}
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">Details</Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Transaction Details</DialogTitle>
                              <DialogDescription>
                                Transaction #{transaction.id} - {transaction.type}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                  <label className="text-sm font-medium">Transaction ID</label>
                                  <div className="p-2 rounded bg-secondary/20">
                                    {transaction.id}
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-sm font-medium">Player</label>
                                  <div className="p-2 rounded bg-secondary/20">
                                    {transaction.player}
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-sm font-medium">Type</label>
                                  <div className="p-2 rounded bg-secondary/20">
                                    <Badge
                                      variant={transaction.type === 'deposit' ? 'default' : 'secondary'}
                                      className="capitalize"
                                    >
                                      {transaction.type}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-sm font-medium">Amount</label>
                                  <div className="p-2 rounded bg-secondary/20 font-medium">
                                    {formatCurrency(transaction.amount)}
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-sm font-medium">Status</label>
                                  <div className="p-2 rounded bg-secondary/20">
                                    <Badge
                                      variant={
                                        transaction.status === 'completed' ? 'outline' : 
                                        transaction.status === 'pending' ? 'secondary' : 'destructive'
                                      }
                                      className={
                                        transaction.status === 'completed' ? 'text-green-500' : 
                                        transaction.status === 'pending' ? 'text-yellow-500' : 'text-red-500'
                                      }
                                    >
                                      {transaction.status}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-sm font-medium">Time</label>
                                  <div className="p-2 rounded bg-secondary/20">
                                    {transaction.time}
                                  </div>
                                </div>
                              </div>
                              
                              <div className="space-y-2">
                                <label className="text-sm font-medium">Receipt</label>
                                {transaction.receiptProvided ? (
                                  <div className="border rounded-md p-4 flex items-center justify-center">
                                    <div className="text-center">
                                      <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                                      <Button variant="outline" size="sm">View Receipt</Button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="border border-dashed rounded-md p-4 flex items-center justify-center">
                                    <div className="text-center text-muted-foreground">
                                      <p>No receipt provided</p>
                                      <Button variant="outline" size="sm" className="mt-2">Upload Receipt</Button>
                                    </div>
                                  </div>
                                )}
                              </div>
                              
                              <div className="space-y-2">
                                <label className="text-sm font-medium">Transaction Notes</label>
                                <Textarea 
                                  placeholder="Add notes about this transaction..." 
                                  defaultValue={transaction.status === 'rejected' ? "Transaction rejected due to insufficient documentation." : ""}
                                />
                              </div>
                            </div>
                            <DialogFooter>
                              {transaction.status === 'pending' && (
                                <div className="flex justify-between w-full">
                                  <Button variant="destructive">Reject</Button>
                                  <Button>Approve</Button>
                                </div>
                              )}
                              {transaction.status !== 'pending' && (
                                <Button>Close</Button>
                              )}
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="flex justify-between mt-2">
              <div className="text-sm text-muted-foreground">
                Showing <strong>{transactionsData.length}</strong> of <strong>{transactionsData.length}</strong> transactions
              </div>
              <div className="space-x-2">
                <Button variant="outline" size="sm" disabled>Previous</Button>
                <Button variant="outline" size="sm" disabled>Next</Button>
              </div>
            </CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="commissions" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Earnings
                </CardTitle>
                <CircleDollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(totalEarnings)}</div>
                <p className="text-xs text-muted-foreground">
                  Lifetime commission earnings
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  This Month
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(commissionsData.filter(c => c.date.includes('This month')).reduce((sum, item) => sum + item.amount, 0))}
                </div>
                <p className="text-xs text-muted-foreground">
                  {commissionsData.filter(c => c.date.includes('This month') && c.status === 'Pending').length} pending payments
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Last Month
                </CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(commissionsData.filter(c => c.date.includes('Last month')).reduce((sum, item) => sum + item.amount, 0))}
                </div>
                <p className="text-xs text-muted-foreground">
                  100% paid out
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Commission Rate
                </CardTitle>
                <Percent className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12.5%</div>
                <p className="text-xs text-muted-foreground">
                  Base rate + performance bonus
                </p>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Commission History</CardTitle>
              <CardDescription>
                Your commission earnings and payment history
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Period</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Transactions</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {commissionsData.map((commission) => (
                    <TableRow key={commission.id}>
                      <TableCell>{commission.date}</TableCell>
                      <TableCell>{commission.type}</TableCell>
                      <TableCell>{commission.relatedTransactions}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(commission.amount)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={commission.status === 'Paid' ? 'outline' : 'secondary'}
                          className={commission.status === 'Paid' ? 'text-green-500' : 'text-yellow-500'}
                        >
                          {commission.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">Details</Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Commission Details</DialogTitle>
                              <DialogDescription>
                                {commission.type} - {commission.date}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                  <label className="text-sm font-medium">Commission Type</label>
                                  <div className="p-2 rounded bg-secondary/20">
                                    {commission.type}
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-sm font-medium">Period</label>
                                  <div className="p-2 rounded bg-secondary/20">
                                    {commission.date}
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-sm font-medium">Amount</label>
                                  <div className="p-2 rounded bg-secondary/20 font-medium">
                                    {formatCurrency(commission.amount)}
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-sm font-medium">Status</label>
                                  <div className="p-2 rounded bg-secondary/20">
                                    <Badge
                                      variant={commission.status === 'Paid' ? 'outline' : 'secondary'}
                                      className={commission.status === 'Paid' ? 'text-green-500' : 'text-yellow-500'}
                                    >
                                      {commission.status}
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                              
                              <div className="space-y-2">
                                <label className="text-sm font-medium">Related Transactions</label>
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>Player</TableHead>
                                      <TableHead>Type</TableHead>
                                      <TableHead>Amount</TableHead>
                                      <TableHead>Commission</TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {[...Array(Math.min(commission.relatedTransactions, 3))].map((_, i) => {
                                      const isDeposit = i % 2 === 0;
                                      const amount = 100 + Math.floor(Math.random() * 500);
                                      const commAmount = Math.round(amount * 0.125 * 10) / 10;
                                      
                                      return (
                                        <TableRow key={i}>
                                          <TableCell>
                                            {playersData[i % playersData.length].username}
                                          </TableCell>
                                          <TableCell>
                                            <Badge
                                              variant={isDeposit ? 'default' : 'secondary'}
                                              className="capitalize"
                                            >
                                              {isDeposit ? 'deposit' : 'withdrawal'}
                                            </Badge>
                                          </TableCell>
                                          <TableCell>
                                            {formatCurrency(amount)}
                                          </TableCell>
                                          <TableCell className="font-medium">
                                            {formatCurrency(commAmount)}
                                          </TableCell>
                                        </TableRow>
                                      );
                                    })}
                                    {commission.relatedTransactions > 3 && (
                                      <TableRow>
                                        <TableCell colSpan={4} className="text-center text-sm text-muted-foreground">
                                          And {commission.relatedTransactions - 3} more transactions...
                                        </TableCell>
                                      </TableRow>
                                    )}
                                  </TableBody>
                                </Table>
                              </div>
                              
                              {commission.status === 'Paid' && (
                                <div className="space-y-2">
                                  <label className="text-sm font-medium">Payment Information</label>
                                  <div className="p-3 rounded bg-secondary/20 space-y-1">
                                    <div className="flex justify-between">
                                      <span className="text-sm text-muted-foreground">Payment Date:</span>
                                      <span className="text-sm">June 15, 2025</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-sm text-muted-foreground">Payment Method:</span>
                                      <span className="text-sm">Bank Transfer</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-sm text-muted-foreground">Reference:</span>
                                      <span className="text-sm">COM-{1000 + commission.id}</span>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                            <DialogFooter>
                              <Button>Download Statement</Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full">View Full Commission History</Button>
            </CardFooter>
          </Card>
          
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Commission Structure</CardTitle>
                <CardDescription>
                  Your current commission rates and bonuses
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium">Base Commission Rates</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span>Deposit Transactions</span>
                        <Badge variant="outline">10%</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Player Acquisition</span>
                        <Badge variant="outline">$25 per player</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Withdrawal Transactions</span>
                        <Badge variant="outline">5%</Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium">Performance Bonuses</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span>Monthly Volume Bonus</span>
                        <Badge variant="outline" className="text-green-500">+2.5%</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Player Retention Bonus</span>
                        <Badge variant="outline" className="text-green-500">+1.0%</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Documentation Quality</span>
                        <Badge variant="outline" className="text-yellow-500">±0.0%</Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium">Your Total Rate</h3>
                    <div className="p-3 rounded bg-secondary/20">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Effective Commission Rate</span>
                        <span className="font-bold text-lg">13.5%</span>
                      </div>
                      <div className="mt-2">
                        <div className="text-xs text-muted-foreground mb-1">Performance Level</div>
                        <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: '87%' }}></div>
                        </div>
                        <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                          <span>Base: 10%</span>
                          <span>Current: 13.5%</span>
                          <span>Max: 15%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">View Commission Guidelines</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Payout Schedule</CardTitle>
                <CardDescription>
                  Commission payment timeline and next payouts
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="bg-secondary/20 p-4 rounded-md">
                    <h3 className="font-medium mb-3">Next Commission Payment</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Payment Date</p>
                        <p className="font-medium">June 15, 2025</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Estimated Amount</p>
                        <p className="font-medium">{formatCurrency(175)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Payment Method</p>
                        <p className="font-medium">Bank Transfer</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Status</p>
                        <Badge variant="secondary">Processing</Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium">Payment Schedule</h3>
                    <div className="space-y-4">
                      <div className="border-l-4 border-green-500 pl-3 py-1">
                        <p className="font-medium">Monthly Commissions</p>
                        <p className="text-sm text-muted-foreground">
                          Paid on the 15th of each month for the previous month's activity
                        </p>
                      </div>
                      <div className="border-l-4 border-blue-500 pl-3 py-1">
                        <p className="font-medium">Acquisition Bonuses</p>
                        <p className="text-sm text-muted-foreground">
                          Paid immediately upon successful player verification
                        </p>
                      </div>
                      <div className="border-l-4 border-purple-500 pl-3 py-1">
                        <p className="font-medium">Performance Bonuses</p>
                        <p className="text-sm text-muted-foreground">
                          Calculated quarterly and paid with the next monthly commission
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium">Payment Methods</h3>
                    <div className="p-3 rounded bg-secondary/20">
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                          <span>BDO - ****6789</span>
                        </div>
                        <Badge variant="outline" className="text-green-500">Default</Badge>
                      </div>
                      <Button variant="outline" size="sm">Update Payment Method</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full">View Payment History</Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="tools" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Player Verification</CardTitle>
                <CardDescription>
                  Verify player identities and documents
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center text-center">
                <FileText className="h-12 w-12 text-primary/60 mb-4" />
                <p className="text-sm text-muted-foreground mb-4">
                  Verify player identities with our streamlined verification process. Upload documents and get verification status in minutes.
                </p>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Launch Verification Tool</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Transaction Calculator</CardTitle>
                <CardDescription>
                  Calculate fees, commissions, and limits
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center text-center">
                <CircleDollarSign className="h-12 w-12 text-primary/60 mb-4" />
                <p className="text-sm text-muted-foreground mb-4">
                  Calculate transaction fees, your commission, and check player limits before processing transactions.
                </p>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Open Calculator</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Marketing Materials</CardTitle>
                <CardDescription>
                  Access promotional materials for players
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center text-center">
                <Activity className="h-12 w-12 text-primary/60 mb-4" />
                <p className="text-sm text-muted-foreground mb-4">
                  Access promotional materials, referral links, and marketing resources to help grow your player base.
                </p>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Access Materials</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Performance Analytics</CardTitle>
                <CardDescription>
                  Track your performance metrics
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center text-center">
                <TrendingUp className="h-12 w-12 text-primary/60 mb-4" />
                <p className="text-sm text-muted-foreground mb-4">
                  Detailed analytics on your performance, transaction volumes, player acquisition, and more.
                </p>
              </CardContent>
              <CardFooter>
                <Button className="w-full">View Analytics</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Training Center</CardTitle>
                <CardDescription>
                  Access training materials and guides
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center text-center">
                <Users className="h-12 w-12 text-primary/60 mb-4" />
                <p className="text-sm text-muted-foreground mb-4">
                  Access training materials, process guides, and best practices to improve your performance.
                </p>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Open Training Center</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Support Center</CardTitle>
                <CardDescription>
                  Get help and support for any issues
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center text-center">
                <HelpCircle className="h-12 w-12 text-primary/60 mb-4" />
                <p className="text-sm text-muted-foreground mb-4">
                  Access support resources, contact your area manager, or submit support tickets for any issues.
                </p>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Contact Support</Button>
              </CardFooter>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Frequently used tools and actions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4">
                <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                  <UserPlus className="h-6 w-6" />
                  <span>New Player</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                  <Upload className="h-6 w-6" />
                  <span>New Deposit</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                  <Download className="h-6 w-6" />
                  <span>New Withdrawal</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                  <FileText className="h-6 w-6" />
                  <span>Verify Documents</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                  <CircleDollarSign className="h-6 w-6" />
                  <span>Commission Report</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                  <Activity className="h-6 w-6" />
                  <span>Transaction History</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                  <Clock className="h-6 w-6" />
                  <span>Pending Approvals</span>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                  <HelpCircle className="h-6 w-6" />
                  <span>Help & Support</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </Layout>
  );
}