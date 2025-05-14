import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { Transaction } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, BarChart3, CircleDollarSign, Users, TrendingUp, AlertCircle, PieChart, Building } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart as RePieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Redirect } from "wouter";

// Placeholder data for demonstration
const citiesPerformanceData = [
  { name: "Capital City", transactions: 210, revenue: 2100, agents: 12, growth: 14 },
  { name: "Riverside", transactions: 175, revenue: 1750, agents: 8, growth: 9 },
  { name: "Mountain View", transactions: 152, revenue: 1520, agents: 7, growth: 11 },
  { name: "Lakeside", transactions: 128, revenue: 1280, agents: 6, growth: 8 },
  { name: "Sunset Valley", transactions: 95, revenue: 950, agents: 5, growth: 7 },
];

const weeklyRevenueData = [
  { day: "Mon", revenue: 680, transactions: 68 },
  { day: "Tue", revenue: 720, transactions: 74 },
  { day: "Wed", revenue: 850, transactions: 82 },
  { day: "Thu", revenue: 790, transactions: 78 },
  { day: "Fri", revenue: 950, transactions: 92 },
  { day: "Sat", revenue: 880, transactions: 85 },
  { day: "Sun", revenue: 760, transactions: 71 },
];

const playerRetentionData = [
  { name: "New Players", value: 35 },
  { name: "Returning", value: 45 },
  { name: "Loyal", value: 20 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28'];

interface CityManagerItem {
  id: number;
  name: string;
  city: string;
  performance: number;
  transactionVolume: number;
  playerCount: number;
  alert: boolean;
}

const cityManagersData: CityManagerItem[] = [
  { id: 1, name: "James Wilson", city: "Capital City", performance: 92, transactionVolume: 58000, playerCount: 420, alert: false },
  { id: 2, name: "Emily Rodriguez", city: "Riverside", performance: 87, transactionVolume: 42000, playerCount: 310, alert: false },
  { id: 3, name: "Daniel Kim", city: "Mountain View", performance: 79, transactionVolume: 36000, playerCount: 280, alert: true },
  { id: 4, name: "Sophia Patel", city: "Lakeside", performance: 91, transactionVolume: 33000, playerCount: 240, alert: false },
  { id: 5, name: "Robert Lee", city: "Sunset Valley", performance: 85, transactionVolume: 29000, playerCount: 190, alert: false },
];

export default function RegionalManagerDashboard() {
  const { user } = useAuth();
  
  // Redirect if user is not a regional manager
  if (user?.role !== "regional_manager") {
    return <Redirect to="/" />;
  }
  
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    enabled: !!user,
  });
  
  // Calculate some metrics
  const totalRevenue = citiesPerformanceData.reduce((sum, item) => sum + item.revenue, 0);
  const totalTransactions = citiesPerformanceData.reduce((sum, item) => sum + item.transactions, 0);
  const totalAgents = citiesPerformanceData.reduce((sum, item) => sum + item.agents, 0);
  const avgGrowth = citiesPerformanceData.reduce((sum, item) => sum + item.growth, 0) / citiesPerformanceData.length;
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };
  
  return (
    <Layout title="Regional Manager Dashboard">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Regional Revenue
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
              {(totalTransactions / 7).toFixed(0)} per day
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              City Managers & Agents
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cityManagersData.length} / {totalAgents}</div>
            <p className="text-xs text-muted-foreground">
              Managers / Agents
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Regional Growth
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
          <TabsTrigger value="overview">Regional Overview</TabsTrigger>
          <TabsTrigger value="cities">City Performance</TabsTrigger>
          <TabsTrigger value="managers">City Managers</TabsTrigger>
          <TabsTrigger value="players">Player Retention</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Weekly Revenue</CardTitle>
              <CardDescription>
                Total revenue generated across all cities in the region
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
                <CardTitle>City Performance</CardTitle>
                <CardDescription>
                  Transaction volume by city
                </CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={citiesPerformanceData}>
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
                <CardTitle>Player Retention</CardTitle>
                <CardDescription>
                  Distribution of player types in the region
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center">
                  <ResponsiveContainer width="100%" height={250}>
                    <RePieChart>
                      <Pie
                        data={playerRetentionData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        paddingAngle={5}
                        dataKey="value"
                        label={({name, percent}) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {playerRetentionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </RePieChart>
                  </ResponsiveContainer>
                  
                  <div className="flex justify-center mt-4 space-x-4">
                    {playerRetentionData.map((entry, index) => (
                      <div key={`legend-${index}`} className="flex items-center">
                        <div 
                          className="w-3 h-3 mr-1 rounded-full" 
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="text-sm">{entry.name}: {entry.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="cities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>City Performance Metrics</CardTitle>
              <CardDescription>
                Key performance indicators for each city in the region
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                {citiesPerformanceData.map((city) => (
                  <div key={city.name} className="flex flex-col space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Building className="h-4 w-4 text-muted-foreground" />
                        <h3 className="font-semibold">{city.name}</h3>
                      </div>
                      <Button variant="ghost" size="sm" className="gap-1">
                        Details <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Revenue</p>
                        <p className="text-lg font-semibold">{formatCurrency(city.revenue)}</p>
                      </div>
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Transactions</p>
                        <p className="text-lg font-semibold">{city.transactions}</p>
                      </div>
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Agents</p>
                        <p className="text-lg font-semibold">{city.agents}</p>
                      </div>
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Growth</p>
                        <p className="text-lg font-semibold">+{city.growth}%</p>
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
                <CardTitle>Resource Allocation</CardTitle>
                <CardDescription>
                  Distribution of resources across cities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {citiesPerformanceData.map((city) => (
                    <div key={`resource-${city.name}`} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{city.name}</span>
                        <span className="text-muted-foreground">
                          {Math.round((city.revenue / totalRevenue) * 100)}%
                        </span>
                      </div>
                      <Progress value={Math.round((city.revenue / totalRevenue) * 100)} />
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">Adjust Allocation</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Campaign Performance</CardTitle>
                <CardDescription>
                  Marketing campaign effectiveness by city
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {citiesPerformanceData.map((city, index) => {
                    // Calculate a fake campaign effectiveness score
                    const campaignScore = 65 + Math.round(Math.random() * 25);
                    const campaignColor = 
                      campaignScore > 85 ? 'text-green-500' : 
                      campaignScore > 75 ? 'text-blue-500' : 
                      campaignScore > 65 ? 'text-yellow-500' : 'text-red-500';
                    
                    return (
                      <div key={`campaign-${city.name}`} className="flex justify-between items-center p-3 bg-secondary/20 rounded-md">
                        <div className="flex flex-col">
                          <span className="font-medium">{city.name}</span>
                          <span className="text-sm text-muted-foreground">
                            {['Player Acquisition', 'Retention', 'Re-engagement', 'Awareness', 'Promotion'][index % 5]} Campaign
                          </span>
                        </div>
                        <div className={`font-bold text-lg ${campaignColor}`}>
                          {campaignScore}%
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Launch New Campaign</Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="managers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>City Manager Performance</CardTitle>
              <CardDescription>
                Performance metrics for each city manager
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {cityManagersData.map((manager) => (
                  <div key={manager.id} className="flex flex-col space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-3 h-3 rounded-full ${
                          manager.performance > 90 ? 'bg-green-500' : 
                          manager.performance > 85 ? 'bg-blue-500' : 
                          manager.performance > 80 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}></span>
                        <h3 className="font-semibold">{manager.name}</h3>
                        <span className="text-sm text-muted-foreground">
                          ({manager.city})
                        </span>
                        {manager.alert && (
                          <span className="flex items-center text-amber-500 text-sm">
                            <AlertCircle className="h-3.5 w-3.5 mr-1" />
                            Needs attention
                          </span>
                        )}
                      </div>
                      <Button variant="ghost" size="sm" className="gap-1">
                        Details <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="space-y-2">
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
                      <Progress 
                        value={manager.performance} 
                        className={
                          manager.performance > 90 ? 'bg-green-100' : 
                          manager.performance > 85 ? 'bg-blue-100' : 
                          manager.performance > 80 ? 'bg-yellow-100' : 'bg-red-100'
                        }
                      />
                    </div>
                    
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Transaction Volume</p>
                        <p className="text-lg font-semibold">{formatCurrency(manager.transactionVolume)}</p>
                      </div>
                      <div className="bg-secondary/20 p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">Player Count</p>
                        <p className="text-lg font-semibold">{manager.playerCount}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="players" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Player Retention Analysis</CardTitle>
                <CardDescription>
                  Player retention metrics across the region
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-secondary/20 p-4 rounded-md">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-semibold">30-Day Retention Rate</h3>
                      <span className="text-green-500 font-medium">68%</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Percentage of players still active 30 days after registration
                    </p>
                  </div>
                  
                  <div className="bg-secondary/20 p-4 rounded-md">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-semibold">90-Day Retention Rate</h3>
                      <span className="text-yellow-500 font-medium">42%</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Percentage of players still active 90 days after registration
                    </p>
                  </div>
                  
                  <div className="bg-secondary/20 p-4 rounded-md">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-semibold">Churn Rate</h3>
                      <span className="text-red-500 font-medium">14%</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Monthly rate at which players become inactive
                    </p>
                  </div>
                  
                  <div className="bg-secondary/20 p-4 rounded-md">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-semibold">Reactivation Rate</h3>
                      <span className="text-blue-500 font-medium">22%</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Percentage of churned players who return within 60 days
                    </p>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">Detailed Retention Report</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Player Segmentation</CardTitle>
                <CardDescription>
                  Player breakdown by activity and value
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center mb-6">
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart className="h-8 w-8 text-primary/60" />
                  </ResponsiveContainer>
                  <div className="grid grid-cols-2 gap-4 w-full">
                    <div className="bg-secondary/20 p-3 rounded-md">
                      <p className="text-sm text-muted-foreground">High Value Players</p>
                      <p className="text-lg font-semibold">18%</p>
                    </div>
                    <div className="bg-secondary/20 p-3 rounded-md">
                      <p className="text-sm text-muted-foreground">Regular Players</p>
                      <p className="text-lg font-semibold">54%</p>
                    </div>
                    <div className="bg-secondary/20 p-3 rounded-md">
                      <p className="text-sm text-muted-foreground">Casual Players</p>
                      <p className="text-lg font-semibold">28%</p>
                    </div>
                    <div className="bg-secondary/20 p-3 rounded-md">
                      <p className="text-sm text-muted-foreground">New Players</p>
                      <p className="text-lg font-semibold">+12% MoM</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold text-sm">Player Engagement Strategies</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" size="sm">Retention Campaign</Button>
                    <Button variant="outline" size="sm">Value Upgrade</Button>
                    <Button variant="outline" size="sm">Reactivation</Button>
                    <Button variant="outline" size="sm">Refer-a-Friend</Button>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Launch Player Campaign</Button>
              </CardFooter>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Player Activity by City</CardTitle>
              <CardDescription>
                Distribution of player activity across cities
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={citiesPerformanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value, name) => [
                    name === 'agents' ? `${value} Agents` : 
                    name === 'growth' ? `${value}% Growth` : value,
                    name === 'agents' ? 'Agents' : 
                    name === 'growth' ? 'Growth' : name
                  ]} />
                  <Legend />
                  <Bar dataKey="transactions" fill="#8884d8" name="Player Activity" />
                  <Bar dataKey="growth" fill="#82ca9d" name="Growth Rate" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </Layout>
  );
}