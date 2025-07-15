import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { 
  Calendar,
  Download, 
  Users, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { DateRange } from "react-day-picker";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { format, subDays, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from "date-fns";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { DownloadIcon } from "lucide-react";

// Types
type RebateAnalytics = {
  totalEarnedFromDownlines: number;
  totalGivenToUplines: number;
  totalTransactionCount: number;
  rebatesByUserRole: {
    role: string;
    total: number;
    count: number;
  }[];
  rebatesByDate: {
    date: string;
    earned: number;
    given: number;
  }[];
  topDownlineUsers: {
    userId: number;
    username: string;
    fullname: string;
    role: string;
    totalRebates: number;
    transactionCount: number;
  }[];
  rebateDistribution: {
    type: string; // "deposit" or "withdrawal"
    value: number;
  }[];
};

type RebateDetails = {
  id: number;
  fromUsername: string;
  toUsername: string;
  fromRole: string;
  toRole: string;
  amount: number;
  percentage: number;
  calculatedFrom: number;
  status: string;
  type: string;
  date: string;
};

export default function RebateAnalyticsPage() {
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: new Date()
  });
  const [tab, setTab] = useState("overview");
  const [timeframe, setTimeframe] = useState("month");
  
  // Set appropriate date range when timeframe changes
  useEffect(() => {
    const now = new Date();
    switch (timeframe) {
      case "week":
        setDateRange({
          from: startOfWeek(now),
          to: now
        });
        break;
      case "month":
        setDateRange({
          from: startOfMonth(now),
          to: now
        });
        break;
      case "quarter":
        setDateRange({
          from: subDays(now, 90),
          to: now
        });
        break;
      case "year":
        setDateRange({
          from: new Date(now.getFullYear(), 0, 1),
          to: now
        });
        break;
      default:
        break;
    }
  }, [timeframe]);
  
  // Query rebate analytics data
  const { data: analytics, isLoading: isAnalyticsLoading } = useQuery({
    queryKey: [
      '/api/rebate-analytics',
      user?.id,
      dateRange?.from ? format(dateRange.from, 'yyyy-MM-dd') : null,
      dateRange?.to ? format(dateRange.to, 'yyyy-MM-dd') : null
    ],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (dateRange?.from) {
        params.append('from', format(dateRange.from, 'yyyy-MM-dd'));
      }
      if (dateRange?.to) {
        params.append('to', format(dateRange.to, 'yyyy-MM-dd'));
      }
      
      const res = await apiRequest('GET', `/api/rebate-analytics?${params.toString()}`);
      return await res.json() as RebateAnalytics;
    },
    enabled: !!user && !!dateRange?.from && !!dateRange?.to
  });
  
  // Query detailed rebate transactions
  const { data: rebateDetails, isLoading: isDetailsLoading } = useQuery({
    queryKey: [
      '/api/rebate-details',
      user?.id,
      dateRange?.from ? format(dateRange.from, 'yyyy-MM-dd') : null,
      dateRange?.to ? format(dateRange.to, 'yyyy-MM-dd') : null
    ],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (dateRange?.from) {
        params.append('from', format(dateRange.from, 'yyyy-MM-dd'));
      }
      if (dateRange?.to) {
        params.append('to', format(dateRange.to, 'yyyy-MM-dd'));
      }
      
      const res = await apiRequest('GET', `/api/rebate-details?${params.toString()}`);
      return await res.json() as RebateDetails[];
    },
    enabled: !!user && tab === "transactions" && !!dateRange?.from && !!dateRange?.to
  });
  
  // Prepare data for the data table
  const columns = [
    {
      accessorKey: "date",
      header: "Date",
      cell: ({ row }: any) => format(new Date(row.original.date), "MMM dd, yyyy h:mm a")
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }: any) => (
        <div className="flex items-center">
          {row.original.type === "deposit" ? (
            <ArrowUpRight className="mr-2 h-4 w-4 text-green-500" />
          ) : (
            <ArrowDownRight className="mr-2 h-4 w-4 text-red-500" />
          )}
          {row.original.type.charAt(0).toUpperCase() + row.original.type.slice(1)}
        </div>
      )
    },
    {
      accessorKey: "fromUsername",
      header: "From User"
    },
    {
      accessorKey: "fromRole",
      header: "From Role"
    },
    {
      accessorKey: "toUsername",
      header: "To User"
    },
    {
      accessorKey: "toRole",
      header: "To Role"
    },
    {
      accessorKey: "percentage",
      header: "Rebate %",
      cell: ({ row }: any) => `${row.original.percentage}%`
    },
    {
      accessorKey: "calculatedFrom",
      header: "Base Amount",
      cell: ({ row }: any) => `₱${row.original.calculatedFrom.toLocaleString()}`
    },
    {
      accessorKey: "amount",
      header: "Rebate Amount",
      cell: ({ row }: any) => (
        <span className={row.original.type === "deposit" ? "text-green-600 font-medium" : "text-red-600 font-medium"}>
          ₱{row.original.amount.toLocaleString()}
        </span>
      )
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }: any) => (
        <span className={
          row.original.status === "completed" 
            ? "px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium"
            : row.original.status === "pending"
              ? "px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium"
              : "px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium"
        }>
          {row.original.status.charAt(0).toUpperCase() + row.original.status.slice(1)}
        </span>
      )
    }
  ];
  
  // Function to export data to CSV
  const exportToCSV = () => {
    if (!rebateDetails) return;
    
    // Create CSV content
    const header = columns.map(col => col.header).join(',');
    const rows = rebateDetails.map(row => {
      return [
        format(new Date(row.date), "yyyy-MM-dd HH:mm:ss"),
        row.type,
        `"${row.fromUsername}"`,
        `"${row.fromRole}"`,
        `"${row.toUsername}"`,
        `"${row.toRole}"`,
        row.percentage,
        row.calculatedFrom,
        row.amount,
        row.status
      ].join(',');
    }).join('\n');
    
    const csv = `${header}\n${rows}`;
    
    // Create download link
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `rebate-details-${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  // Color array for pie chart
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];
  
  // Handle loading states
  if (isAnalyticsLoading && tab === "overview") {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  if (isDetailsLoading && tab === "transactions") {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Rebate Analytics</h1>
          <p className="text-muted-foreground">
            Track and analyze your rebate performance across your network
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <DateRangePicker
            value={dateRange}
            onValueChange={setDateRange}
          />
          
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select timeframe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">Last 3 Months</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="transactions">Transaction Details</TabsTrigger>
          <TabsTrigger value="downlines">Downline Analysis</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">
                  Total Rebate Earnings
                </CardTitle>
                <CardDescription>
                  From downline transactions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  ₱{analytics?.totalEarnedFromDownlines.toLocaleString() || "0"}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Based on {analytics?.totalTransactionCount || 0} transactions
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">
                  Rebate to Uplines
                </CardTitle>
                <CardDescription>
                  Paid to your upline agents
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-amber-600">
                  ₱{analytics?.totalGivenToUplines.toLocaleString() || "0"}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  From your transactions and downlines
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">
                  Net Rebate Impact
                </CardTitle>
                <CardDescription>
                  Your overall rebate performance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">
                  ₱{((analytics?.totalEarnedFromDownlines || 0) - (analytics?.totalGivenToUplines || 0)).toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Earnings minus payments to uplines
                </p>
              </CardContent>
            </Card>
          </div>
          
          {/* Charts */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Rebate Trend</CardTitle>
                <CardDescription>Earned vs given over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={analytics?.rebatesByDate || []}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(date) => {
                        const dateObj = new Date(date);
                        return format(dateObj, 'MMM dd');
                      }}
                    />
                    <YAxis />
                    <Tooltip 
                      formatter={(value: number) => [`₱${value.toLocaleString()}`, undefined]}
                      labelFormatter={(label) => format(new Date(label), 'MMMM d, yyyy')}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="earned" name="Earnings" stroke="#10b981" activeDot={{ r: 8 }} />
                    <Line type="monotone" dataKey="given" name="Given to Uplines" stroke="#f59e0b" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Rebate Distribution</CardTitle>
                <CardDescription>By transaction type</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center">
                <div className="h-[300px] w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={analytics?.rebateDistribution || []}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        nameKey="type"
                      >
                        {analytics?.rebateDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.type === 'deposit' ? '#10b981' : '#ef4444'} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: number) => [`₱${value.toLocaleString()}`, undefined]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Rebate by User Role</CardTitle>
              <CardDescription>Distribution across different roles in your network</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={analytics?.rebatesByUserRole || []}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="role" />
                  <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                  <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                  <Tooltip 
                    formatter={(value: number, name: string) => {
                      if (name === 'total') return [`₱${value.toLocaleString()}`, 'Total Rebate'];
                      return [value, 'Transaction Count'];
                    }}
                  />
                  <Legend />
                  <Bar yAxisId="left" dataKey="total" name="Total Rebate" fill="#8884d8" />
                  <Bar yAxisId="right" dataKey="count" name="Transaction Count" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="transactions" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Rebate Transactions</CardTitle>
                <CardDescription>Detailed view of all rebate transactions</CardDescription>
              </div>
              <Button variant="outline" onClick={exportToCSV}>
                <DownloadIcon className="mr-2 h-4 w-4" />
                Export to CSV
              </Button>
            </CardHeader>
            <CardContent>
              {rebateDetails && (
                <DataTable 
                  columns={columns} 
                  data={rebateDetails} 
                  searchColumn="fromUsername"
                  searchPlaceholder="Search by username..."
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="downlines" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Rebate Contributors</CardTitle>
              <CardDescription>Downlines generating the most rebates for you</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {analytics?.topDownlineUsers?.map((user, index) => (
                  <div key={user.userId} className="flex items-center">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center mr-4">
                      {index + 1}
                    </div>
                    <div className="flex-grow">
                      <div className="flex items-center justify-between mb-1">
                        <div>
                          <span className="font-medium">{user.fullname}</span>
                          <span className="text-muted-foreground ml-2">@{user.username}</span>
                          <span className="ml-2 px-2 py-0.5 bg-slate-700/50 text-slate-300 rounded-full text-xs border border-slate-600/30">
                            {user.role}
                          </span>
                        </div>
                        <div className="font-semibold text-green-600">₱{user.totalRebates.toLocaleString()}</div>
                      </div>
                      <div className="w-full bg-slate-700/50 rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ 
                            width: `${(user.totalRebates / (analytics.topDownlineUsers[0]?.totalRebates || 1)) * 100}%` 
                          }}
                        ></div>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {user.transactionCount} transactions
                      </div>
                    </div>
                  </div>
                ))}
                
                {(!analytics?.topDownlineUsers || analytics.topDownlineUsers.length === 0) && (
                  <div className="text-center py-12">
                    <Users className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                    <h3 className="mt-4 text-lg font-medium">No downline data available</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      You don't have any downlines yet or they haven't made transactions in this period.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}