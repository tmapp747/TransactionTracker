import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { Transaction } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, BadgeDollarSign, Landmark, Map, Users, TrendingUp } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Redirect } from "wouter";

// Placeholder data for demonstration purposes
const countryPerformanceData = [
  { name: "North Region", transactions: 450, revenue: 4500, agents: 24, growth: 12 },
  { name: "South Region", transactions: 380, revenue: 3800, agents: 18, growth: 8 },
  { name: "East Region", transactions: 520, revenue: 5200, agents: 28, growth: 15 },
  { name: "West Region", transactions: 410, revenue: 4100, agents: 22, growth: 10 },
  { name: "Central Region", transactions: 350, revenue: 3500, agents: 16, growth: 7 },
];

const weeklyRevenueData = [
  { day: "Mon", revenue: 1200, transactions: 120 },
  { day: "Tue", revenue: 1400, transactions: 145 },
  { day: "Wed", revenue: 1800, transactions: 165 },
  { day: "Thu", revenue: 1650, transactions: 140 },
  { day: "Fri", revenue: 2100, transactions: 180 },
  { day: "Sat", revenue: 1900, transactions: 165 },
  { day: "Sun", revenue: 1700, transactions: 150 },
];

const monthlyTrendsData = Array.from({ length: 12 }, (_, i) => ({
  month: new Date(0, i).toLocaleString('default', { month: 'short' }),
  revenue: 15000 + Math.random() * 10000,
  players: 750 + Math.random() * 250,
}));

interface RegionalManagerItem {
  id: number;
  name: string;
  region: string;
  performance: number;
  transactionVolume: number;
  playerCount: number;
}

const regionalManagersData: RegionalManagerItem[] = [
  { id: 1, name: "John Smith", region: "North", performance: 94, transactionVolume: 125000, playerCount: 850 },
  { id: 2, name: "Maria Garcia", region: "South", performance: 88, transactionVolume: 98000, playerCount: 720 },
  { id: 3, name: "David Chen", region: "East", performance: 97, transactionVolume: 146000, playerCount: 920 },
  { id: 4, name: "Sarah Johnson", region: "West", performance: 91, transactionVolume: 112000, playerCount: 790 },
  { id: 5, name: "Michael Brown", region: "Central", performance: 86, transactionVolume: 89000, playerCount: 680 },
];

export default function CountryManagerDashboard() {
  const { user } = useAuth();
  
  // Redirect if user is not a country manager
  if (user?.role !== "country_manager") {
    return <Redirect to="/" />;
  }
  
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    enabled: !!user,
  });
  
  // Calculate some basic metrics
  const totalRevenue = countryPerformanceData.reduce((sum, item) => sum + item.revenue, 0);
  const totalTransactions = countryPerformanceData.reduce((sum, item) => sum + item.transactions, 0);
  const totalAgents = countryPerformanceData.reduce((sum, item) => sum + item.agents, 0);
  const avgGrowth = countryPerformanceData.reduce((sum, item) => sum + item.growth, 0) / countryPerformanceData.length;
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };
  
  return (
    <Layout title="Country Manager Dashboard">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Revenue
            </CardTitle>
            <BadgeDollarSign className="h-4 w-4 text-muted-foreground" />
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
              {(totalTransactions / 7).toFixed(0)} per day
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Agents
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAgents}</div>
            <p className="text-xs text-muted-foreground">
              Across {countryPerformanceData.length} regions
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
          <TabsTrigger value="overview">National Overview</TabsTrigger>
          <TabsTrigger value="regional">Regional Breakdown</TabsTrigger>
          <TabsTrigger value="managers">Regional Managers</TabsTrigger>
          <TabsTrigger value="trends">Market Trends</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Weekly Revenue</CardTitle>
              <CardDescription>
                Total revenue generated across all regions
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={weeklyRevenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#8884d8" 
                    strokeWidth={2} 
                    name="Revenue" 
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Regional Performance</CardTitle>
                <CardDescription>
                  Transaction volume by region
                </CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={countryPerformanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="transactions" fill="#8884d8" name="Transactions" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Agent Distribution</CardTitle>
                <CardDescription>
                  Number of agents across regions
                </CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={countryPerformanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="agents" fill="#82ca9d" name="Agents" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="regional" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Regional Breakdown</CardTitle>
              <CardDescription>
                Performance metrics for each region
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                {countryPerformanceData.map((region) => (
                  <div key={region.name} className="flex flex-col space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">{region.name}</h3>
                      <Button variant="ghost" size="sm" className="gap-1">
                        Details <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Revenue</p>
                        <p className="text-lg font-semibold">{formatCurrency(region.revenue)}</p>
                      </div>
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Transactions</p>
                        <p className="text-lg font-semibold">{region.transactions}</p>
                      </div>
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Agents</p>
                        <p className="text-lg font-semibold">{region.agents}</p>
                      </div>
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Growth</p>
                        <p className="text-lg font-semibold">+{region.growth}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Performance Map</CardTitle>
              <CardDescription>
                Geographic distribution of performance
              </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center p-6">
              <div className="flex flex-col items-center justify-center space-y-3 text-center">
                <Map className="h-12 w-12 text-primary/60" />
                <h3 className="font-semibold text-lg">Interactive Map View</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  The interactive performance map will be implemented in a future update. This will display heat maps of transaction volume, revenue, and agent activity across all regions.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="managers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Regional Manager Performance</CardTitle>
              <CardDescription>
                Performance metrics for each regional manager
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                {regionalManagersData.map((manager) => (
                  <div key={manager.id} className="flex flex-col space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-3 h-3 rounded-full ${
                          manager.performance > 95 ? 'bg-green-500' : 
                          manager.performance > 90 ? 'bg-blue-500' : 
                          manager.performance > 85 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}></span>
                        <h3 className="font-semibold">{manager.name}</h3>
                        <span className="text-sm text-muted-foreground">
                          ({manager.region} Region)
                        </span>
                      </div>
                      <Button variant="ghost" size="sm" className="gap-1">
                        Profile <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Performance Score</p>
                        <p className="text-lg font-semibold">{manager.performance}%</p>
                      </div>
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Transaction Volume</p>
                        <p className="text-lg font-semibold">{formatCurrency(manager.transactionVolume)}</p>
                      </div>
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Players</p>
                        <p className="text-lg font-semibold">{manager.playerCount}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Market Trends Analysis</CardTitle>
              <CardDescription>
                Annual trends and forecasting
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={monthlyTrendsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                  <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                  <Tooltip formatter={(value, name) => [
                    name === 'revenue' ? formatCurrency(Number(value)) : value,
                    name === 'revenue' ? 'Revenue' : 'Player Count'
                  ]} />
                  <Legend />
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#8884d8" 
                    activeDot={{ r: 8 }} 
                    name="Revenue" 
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="players" 
                    stroke="#82ca9d" 
                    name="Player Count" 
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Strategic Analysis</CardTitle>
                <CardDescription>
                  Long-term business insights
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-secondary/20 p-4 rounded-md">
                    <h3 className="font-semibold mb-2">Competitive Analysis</h3>
                    <p className="text-sm text-muted-foreground">
                      Market position analysis and competitive intelligence metrics will be added in future updates.
                    </p>
                  </div>
                  <div className="bg-secondary/20 p-4 rounded-md">
                    <h3 className="font-semibold mb-2">Expansion Opportunities</h3>
                    <p className="text-sm text-muted-foreground">
                      Geographic and demographic analysis for potential market expansion.
                    </p>
                  </div>
                  <div className="bg-secondary/20 p-4 rounded-md">
                    <h3 className="font-semibold mb-2">Risk Assessment</h3>
                    <p className="text-sm text-muted-foreground">
                      Comprehensive risk analysis and mitigation strategies.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Financial Planning</CardTitle>
                <CardDescription>
                  Budget allocation and financial forecasting
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-center p-6">
                    <div className="flex flex-col items-center space-y-2">
                      <Landmark className="h-8 w-8 text-primary/60" />
                      <h3 className="font-semibold">Budget Planning</h3>
                      <p className="text-sm text-muted-foreground text-center">
                        Financial planning tools and budget allocation interfaces will be available in future updates.
                      </p>
                      <Button variant="outline" className="mt-2">
                        Schedule Strategy Session
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </Layout>
  );
}