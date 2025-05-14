import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  LineChart, 
  Line,
  AreaChart,
  Area
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  CalendarIcon, 
  Download, 
  BarChart3, 
  PieChart as PieChartIcon,
  LineChart as LineChartIcon
} from "lucide-react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Transaction, Expense, Commission } from "@shared/schema";

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({
    from: new Date(new Date().setDate(new Date().getDate() - 30)),
    to: new Date(),
  });
  const [reportType, setReportType] = useState("transactions");
  const [chartType, setChartType] = useState("bar");
  const [transactionTimeframe, setTransactionTimeframe] = useState("daily");

  // Fetch transactions data
  const { data: transactions = [] } = useQuery<Transaction[], Error>({
    queryKey: ["/api/transactions"],
  });

  // Fetch expenses data
  const { data: expenses = [] } = useQuery<Expense[], Error>({
    queryKey: ["/api/expenses"],
  });

  // Fetch commissions data
  const { data: commissions = [] } = useQuery<Commission[], Error>({
    queryKey: ["/api/commissions"],
  });

  // Filter data based on date range
  const filteredTransactions = transactions.filter(transaction => {
    const transactionDate = new Date(transaction.requestedAt);
    return (
      (!dateRange.from || transactionDate >= dateRange.from) &&
      (!dateRange.to || transactionDate <= dateRange.to)
    );
  });

  const filteredExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return (
      (!dateRange.from || expenseDate >= dateRange.from) &&
      (!dateRange.to || expenseDate <= dateRange.to)
    );
  });

  const filteredCommissions = commissions.filter(commission => {
    const commissionDate = new Date(commission.date);
    return (
      (!dateRange.from || commissionDate >= dateRange.from) &&
      (!dateRange.to || commissionDate <= dateRange.to)
    );
  });

  // Transaction stats
  const depositTransactions = filteredTransactions.filter(t => t.type === "deposit");
  const withdrawalTransactions = filteredTransactions.filter(t => t.type === "withdrawal");
  
  const totalDeposits = depositTransactions.reduce((sum, t) => {
    return sum + (typeof t.amount === 'string' ? parseFloat(t.amount) : t.amount);
  }, 0);
  
  const totalWithdrawals = withdrawalTransactions.reduce((sum, t) => {
    return sum + (typeof t.amount === 'string' ? parseFloat(t.amount) : t.amount);
  }, 0);
  
  const netInflow = totalDeposits - totalWithdrawals;

  // Expense stats
  const totalExpenses = filteredExpenses.reduce((sum, expense) => {
    return sum + (typeof expense.amount === 'string' ? parseFloat(expense.amount) : expense.amount);
  }, 0);

  // Commission stats
  const totalCommissions = filteredCommissions.reduce((sum, commission) => {
    return sum + (typeof commission.amount === 'string' ? parseFloat(commission.amount) : commission.amount);
  }, 0);

  // Transaction distribution data
  const transactionDistributionData = [
    { name: "Deposits", value: totalDeposits, color: "#3b82f6" },
    { name: "Withdrawals", value: totalWithdrawals, color: "#a855f7" },
  ];

  // Expense distribution data
  const expensesByType = filteredExpenses.reduce((acc, expense) => {
    const type = expense.type;
    const amount = typeof expense.amount === 'string' ? parseFloat(expense.amount) : expense.amount;
    
    if (!acc[type]) {
      acc[type] = 0;
    }
    
    acc[type] += amount;
    return acc;
  }, {} as Record<string, number>);

  const expenseDistributionData = Object.keys(expensesByType).map(type => ({
    name: type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' '),
    value: expensesByType[type],
    color: type === 'bank_charges' ? '#ef4444' : 
           type === 'salary' ? '#f59e0b' : 
           type === 'operation' ? '#10b981' : '#3b82f6',
  }));

  // Format and group transaction data by date
  const formatTransactionData = () => {
    const dateFormat = {
      daily: (date: Date) => format(date, 'MMM dd'),
      weekly: (date: Date) => `Week ${Math.ceil(date.getDate() / 7)} - ${format(date, 'MMM')}`,
      monthly: (date: Date) => format(date, 'MMM yyyy'),
    };

    const groupedData: Record<string, { date: string; deposits: number; withdrawals: number }> = {};

    filteredTransactions.forEach(transaction => {
      const date = new Date(transaction.requestedAt);
      const formattedDate = dateFormat[transactionTimeframe as keyof typeof dateFormat](date);
      
      if (!groupedData[formattedDate]) {
        groupedData[formattedDate] = {
          date: formattedDate,
          deposits: 0,
          withdrawals: 0,
        };
      }

      const amount = typeof transaction.amount === 'string' ? parseFloat(transaction.amount) : transaction.amount;
      
      if (transaction.type === "deposit") {
        groupedData[formattedDate].deposits += amount;
      } else if (transaction.type === "withdrawal") {
        groupedData[formattedDate].withdrawals += amount;
      }
    });

    return Object.values(groupedData).sort((a, b) => {
      // Simple sort for this example - would need more sophisticated date parsing for accurate sorting
      return a.date.localeCompare(b.date);
    });
  };

  const transactionChartData = formatTransactionData();

  // Function to download report
  const downloadReport = () => {
    let reportData;
    let fileName;

    if (reportType === "transactions") {
      reportData = filteredTransactions;
      fileName = "transaction-report.csv";
    } else if (reportType === "expenses") {
      reportData = filteredExpenses;
      fileName = "expense-report.csv";
    } else {
      reportData = filteredCommissions;
      fileName = "commission-report.csv";
    }

    // Convert to CSV
    const replacer = (key: string, value: any) => value === null ? '' : value;
    const header = Object.keys(reportData[0] || {});
    const csv = [
      header.join(','),
      ...reportData.map(row => header.map(fieldName => JSON.stringify(row[fieldName as keyof typeof row], replacer)).join(','))
    ].join('\r\n');

    // Download file
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', fileName);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const renderBarChart = () => (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart data={transactionChartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip formatter={(value) => `₱${value.toLocaleString('en-PH', { maximumFractionDigits: 0 })}`} />
        <Legend />
        <Bar dataKey="deposits" name="Deposits" fill="#3b82f6" />
        <Bar dataKey="withdrawals" name="Withdrawals" fill="#a855f7" />
      </BarChart>
    </ResponsiveContainer>
  );

  const renderLineChart = () => (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={transactionChartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip formatter={(value) => `₱${value.toLocaleString('en-PH', { maximumFractionDigits: 0 })}`} />
        <Legend />
        <Line type="monotone" dataKey="deposits" name="Deposits" stroke="#3b82f6" strokeWidth={2} />
        <Line type="monotone" dataKey="withdrawals" name="Withdrawals" stroke="#a855f7" strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  );

  const renderAreaChart = () => (
    <ResponsiveContainer width="100%" height={400}>
      <AreaChart data={transactionChartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip formatter={(value) => `₱${value.toLocaleString('en-PH', { maximumFractionDigits: 0 })}`} />
        <Legend />
        <Area type="monotone" dataKey="deposits" name="Deposits" fill="#3b82f6" stroke="#3b82f6" fillOpacity={0.6} />
        <Area type="monotone" dataKey="withdrawals" name="Withdrawals" fill="#a855f7" stroke="#a855f7" fillOpacity={0.6} />
      </AreaChart>
    </ResponsiveContainer>
  );

  const renderPieChart = () => (
    <ResponsiveContainer width="100%" height={400}>
      <PieChart>
        <Pie
          data={reportType === "transactions" ? transactionDistributionData : expenseDistributionData}
          cx="50%"
          cy="50%"
          labelLine={false}
          outerRadius={150}
          fill="#8884d8"
          dataKey="value"
          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
        >
          {(reportType === "transactions" ? transactionDistributionData : expenseDistributionData).map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => `₱${value.toLocaleString('en-PH', { maximumFractionDigits: 0 })}`} />
      </PieChart>
    </ResponsiveContainer>
  );

  return (
    <Layout title="Reports">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-secondary-900">Financial Reports</h1>
        <Button onClick={downloadReport}>
          <Download className="mr-2 h-4 w-4" /> Download Report
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Deposits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₱{totalDeposits.toLocaleString('en-PH', { maximumFractionDigits: 0 })}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {depositTransactions.length} transactions
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Withdrawals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₱{totalWithdrawals.toLocaleString('en-PH', { maximumFractionDigits: 0 })}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {withdrawalTransactions.length} transactions
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Net Cash Flow</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netInflow >= 0 ? 'text-success' : 'text-destructive'}`}>
              ₱{Math.abs(netInflow).toLocaleString('en-PH', { maximumFractionDigits: 0 })}
              {netInflow >= 0 ? ' inflow' : ' outflow'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {filteredTransactions.length} total transactions
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 mb-6">
        <div className="w-full lg:w-4/5">
          <Card className="h-full">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0 pb-2">
              <div>
                <CardTitle>Financial Activity</CardTitle>
                <CardDescription>Visual representation of your financial data</CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Report Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="transactions">Transactions</SelectItem>
                    <SelectItem value="expenses">Expenses</SelectItem>
                    <SelectItem value="commissions">Commissions</SelectItem>
                  </SelectContent>
                </Select>
                
                {reportType === "transactions" && chartType !== "pie" && (
                  <Select value={transactionTimeframe} onValueChange={setTransactionTimeframe}>
                    <SelectTrigger className="w-[120px]">
                      <SelectValue placeholder="Timeframe" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                
                <div className="flex gap-1">
                  <Button 
                    variant={chartType === "bar" ? "default" : "outline"} 
                    size="icon" 
                    onClick={() => setChartType("bar")}
                    className="h-9 w-9"
                  >
                    <BarChart3 className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant={chartType === "line" ? "default" : "outline"} 
                    size="icon" 
                    onClick={() => setChartType("line")}
                    className="h-9 w-9"
                  >
                    <LineChartIcon className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant={chartType === "area" ? "default" : "outline"} 
                    size="icon" 
                    onClick={() => setChartType("area")}
                    className="h-9 w-9"
                  >
                    <LineChartIcon className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant={chartType === "pie" ? "default" : "outline"} 
                    size="icon" 
                    onClick={() => setChartType("pie")}
                    className="h-9 w-9"
                  >
                    <PieChartIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {chartType === "bar" && renderBarChart()}
              {chartType === "line" && renderLineChart()}
              {chartType === "area" && renderAreaChart()}
              {chartType === "pie" && renderPieChart()}
            </CardContent>
          </Card>
        </div>
        
        <div className="w-full lg:w-1/5">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Date Range</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <div className="grid gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        id="date"
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !dateRange && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateRange?.from ? (
                          dateRange.to ? (
                            <>
                              {format(dateRange.from, "LLL dd, y")} -{" "}
                              {format(dateRange.to, "LLL dd, y")}
                            </>
                          ) : (
                            format(dateRange.from, "LLL dd, y")
                          )
                        ) : (
                          <span>Pick a date range</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        initialFocus
                        mode="range"
                        defaultMonth={dateRange?.from}
                        selected={dateRange}
                        onSelect={setDateRange}
                        numberOfMonths={2}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                
                <div className="space-y-2 mt-4">
                  <div className="text-sm font-medium">Quick Select</div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        const today = new Date();
                        const weekAgo = new Date(today);
                        weekAgo.setDate(today.getDate() - 7);
                        setDateRange({ from: weekAgo, to: today });
                      }}
                    >
                      Last 7 days
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        const today = new Date();
                        const monthAgo = new Date(today);
                        monthAgo.setDate(today.getDate() - 30);
                        setDateRange({ from: monthAgo, to: today });
                      }}
                    >
                      Last 30 days
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        const today = new Date();
                        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
                        setDateRange({ from: startOfMonth, to: today });
                      }}
                    >
                      This month
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        const today = new Date();
                        const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                        const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
                        setDateRange({ from: startOfLastMonth, to: endOfLastMonth });
                      }}
                    >
                      Last month
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-4 mt-6">
                  <div className="grid gap-2">
                    <div className="text-sm font-medium">Summary</div>
                    <div className="grid grid-cols-2 gap-1 text-sm">
                      <div className="text-muted-foreground">Transactions:</div>
                      <div className="text-right">{filteredTransactions.length}</div>
                      
                      <div className="text-muted-foreground">Expenses:</div>
                      <div className="text-right">₱{totalExpenses.toLocaleString('en-PH', { maximumFractionDigits: 0 })}</div>
                      
                      <div className="text-muted-foreground">Commissions:</div>
                      <div className="text-right">₱{totalCommissions.toLocaleString('en-PH', { maximumFractionDigits: 0 })}</div>
                      
                      <div className="text-muted-foreground">Profit:</div>
                      <div className={`text-right ${netInflow - totalExpenses + totalCommissions >= 0 ? 'text-success' : 'text-destructive'}`}>
                        ₱{Math.abs(netInflow - totalExpenses + totalCommissions).toLocaleString('en-PH', { maximumFractionDigits: 0 })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Detailed Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="transactions">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="transactions">Transactions</TabsTrigger>
                <TabsTrigger value="expenses">Expenses</TabsTrigger>
                <TabsTrigger value="commissions">Commissions</TabsTrigger>
              </TabsList>
              <TabsContent value="transactions" className="pt-4">
                {filteredTransactions.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                    No transaction data for the selected period
                  </div>
                ) : (
                  <div className="rounded-md border">
                    <div className="overflow-x-auto">
                      <table className="w-full caption-bottom text-sm">
                        <thead className="[&_tr]:border-b">
                          <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                              Date
                            </th>
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                              User
                            </th>
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                              Type
                            </th>
                            <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">
                              Amount
                            </th>
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                              Status
                            </th>
                          </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                          {filteredTransactions.slice(0, 10).map((transaction) => (
                            <tr key={transaction.id} className="border-b transition-colors hover:bg-muted/50">
                              <td className="p-4 align-middle">
                                {format(new Date(transaction.requestedAt), "MMM dd, yyyy HH:mm")}
                              </td>
                              <td className="p-4 align-middle">User ID: {transaction.userId}</td>
                              <td className="p-4 align-middle capitalize">{transaction.type}</td>
                              <td className="p-4 align-middle text-right">
                                ${typeof transaction.amount === 'string' 
                                  ? parseFloat(transaction.amount).toLocaleString() 
                                  : transaction.amount.toLocaleString()}
                              </td>
                              <td className="p-4 align-middle capitalize">{transaction.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {filteredTransactions.length > 10 && (
                      <div className="p-4 text-center">
                        <Button variant="outline">View All {filteredTransactions.length} Transactions</Button>
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>
              <TabsContent value="expenses" className="pt-4">
                {filteredExpenses.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                    No expense data for the selected period
                  </div>
                ) : (
                  <div className="rounded-md border">
                    <div className="overflow-x-auto">
                      <table className="w-full caption-bottom text-sm">
                        <thead className="[&_tr]:border-b">
                          <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                              Date
                            </th>
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                              Admin
                            </th>
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                              Type
                            </th>
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                              Description
                            </th>
                            <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">
                              Amount
                            </th>
                          </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                          {filteredExpenses.slice(0, 10).map((expense) => (
                            <tr key={expense.id} className="border-b transition-colors hover:bg-muted/50">
                              <td className="p-4 align-middle">
                                {format(new Date(expense.date), "MMM dd, yyyy")}
                              </td>
                              <td className="p-4 align-middle">Admin ID: {expense.adminId}</td>
                              <td className="p-4 align-middle capitalize">{expense.type.replace('_', ' ')}</td>
                              <td className="p-4 align-middle">{expense.description}</td>
                              <td className="p-4 align-middle text-right">
                                ${typeof expense.amount === 'string' 
                                  ? parseFloat(expense.amount).toLocaleString() 
                                  : expense.amount.toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {filteredExpenses.length > 10 && (
                      <div className="p-4 text-center">
                        <Button variant="outline">View All {filteredExpenses.length} Expenses</Button>
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>
              <TabsContent value="commissions" className="pt-4">
                {filteredCommissions.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                    No commission data for the selected period
                  </div>
                ) : (
                  <div className="rounded-md border">
                    <div className="overflow-x-auto">
                      <table className="w-full caption-bottom text-sm">
                        <thead className="[&_tr]:border-b">
                          <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                              Date
                            </th>
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                              Admin
                            </th>
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                              Type
                            </th>
                            <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">
                              Amount
                            </th>
                          </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                          {filteredCommissions.slice(0, 10).map((commission) => (
                            <tr key={commission.id} className="border-b transition-colors hover:bg-muted/50">
                              <td className="p-4 align-middle">
                                {format(new Date(commission.date), "MMM dd, yyyy")}
                              </td>
                              <td className="p-4 align-middle">Admin ID: {commission.adminId}</td>
                              <td className="p-4 align-middle capitalize">{commission.type}</td>
                              <td className="p-4 align-middle text-right">
                                ${typeof commission.amount === 'string' 
                                  ? parseFloat(commission.amount).toLocaleString() 
                                  : commission.amount.toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {filteredCommissions.length > 10 && (
                      <div className="p-4 text-center">
                        <Button variant="outline">
                          View All {filteredCommissions.length} Commissions
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
