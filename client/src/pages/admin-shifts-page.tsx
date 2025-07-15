import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { AdminShift, User } from "@shared/schema";
import { Layout } from "@/components/layout";
import { AdminShiftForm } from "@/components/admin/admin-shift-form";
import { AdminShiftsTable } from "@/components/admin/admin-shifts-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getQueryFn } from "@/lib/queryClient";
import { Loader2, PlayCircle, StopCircle, Clock, BarChart } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminShiftsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("overview");
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"start" | "end">("start");
  
  // Get current shift
  const {
    data: currentShift,
    isLoading: isLoadingCurrentShift,
  } = useQuery<AdminShift | undefined, Error>({
    queryKey: ["/api/admin-shifts/current"],
    queryFn: getQueryFn({ on401: "throw" }),
    retry: false,
  });
  
  // Get all shifts
  const {
    data: shifts,
    isLoading: isLoadingShifts,
  } = useQuery<AdminShift[], Error>({
    queryKey: ["/api/admin-shifts"],
    queryFn: getQueryFn({ on401: "throw" }),
    retry: false,
  });
  
  // Get user details for each shift
  const {
    data: users,
    isLoading: isLoadingUsers,
  } = useQuery<User[]>({
    queryKey: ["/api/users"],
    queryFn: getQueryFn({ on401: "throw" }),
    retry: false,
  });
  
  // Combine shifts with admin details
  const shiftsWithAdmins = shifts?.map(shift => ({
    ...shift,
    admin: users ? users.find((u: User) => u.id === shift.adminId) : undefined
  })) || [];
  
  // Start shift dialog handler
  const handleStartShift = () => {
    if (currentShift) {
      toast({
        title: "Shift already in progress",
        description: "You need to end your current shift before starting a new one.",
        variant: "destructive",
      });
      return;
    }
    
    setFormMode("start");
    setFormOpen(true);
  };
  
  // End shift dialog handler
  const handleEndShift = (shift: AdminShift) => {
    setFormMode("end");
    setFormOpen(true);
  };
  
  // Form success handler
  const handleFormSuccess = () => {
    setFormOpen(false);
  };
  
  // Get date ranges
  const getTodayShifts = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return shiftsWithAdmins.filter(shift => {
      const shiftDate = new Date(shift.startTime);
      shiftDate.setHours(0, 0, 0, 0);
      return shiftDate.getTime() === today.getTime();
    });
  };
  
  const getCurrentWeekShifts = () => {
    const today = new Date();
    const firstDayOfWeek = new Date(today);
    const day = today.getDay() || 7; // Get day of week (0 is Sunday, 6 is Saturday)
    
    // Set to previous Monday
    firstDayOfWeek.setDate(today.getDate() - day + 1);
    firstDayOfWeek.setHours(0, 0, 0, 0);
    
    return shiftsWithAdmins.filter(shift => {
      const shiftDate = new Date(shift.startTime);
      return shiftDate >= firstDayOfWeek;
    });
  };
  
  // Format currency amounts
  const formatCurrency = (amount: number | string | null | undefined) => {
    if (amount === null || amount === undefined) return "₱0";
    const numAmount = typeof amount === "string" ? parseFloat(amount) : amount;
    return `₱${numAmount.toLocaleString('en-PH', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };
  
  // Calculate total balances
  const calculateTotalBalance = (shifts: Array<AdminShift & { admin?: any }>) => {
    return shifts.reduce((sum, shift) => {
      const closing = shift.closingBalance ? parseFloat(shift.closingBalance.toString()) : 0;
      const opening = parseFloat(shift.openingBalance.toString());
      return sum + (closing - opening);
    }, 0);
  };
  
  const todayShifts = getTodayShifts();
  const weekShifts = getCurrentWeekShifts();
  const todayBalance = calculateTotalBalance(todayShifts);
  const weekBalance = calculateTotalBalance(weekShifts);
  
  // Check if user is an admin
  const isAdmin = user?.role === "admin";
  
  if (!isAdmin) {
    return (
      <Layout title="Admin Shifts">
        <div className="flex items-center justify-center h-[70vh]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-secondary-900 mb-2">Access Denied</h2>
            <p className="text-secondary-600">
              You don't have permission to access this page. Please contact an administrator if you believe this is a mistake.
            </p>
          </div>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout title="Admin Shifts">
      <div className="space-y-6">
        {/* Current Shift Status */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Admin Shift Management</h1>
            <p className="text-muted-foreground">
              Manage your admin shifts, track balances, and view shift history
            </p>
          </div>
          
          <div>
            {isLoadingCurrentShift ? (
              <Button disabled>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading...
              </Button>
            ) : currentShift ? (
              <Button onClick={() => handleEndShift(currentShift)} variant="destructive">
                <StopCircle className="mr-2 h-4 w-4" />
                End Current Shift
              </Button>
            ) : (
              <Button onClick={handleStartShift}>
                <PlayCircle className="mr-2 h-4 w-4" />
                Start Shift
              </Button>
            )}
          </div>
        </div>
        
        {/* Active Shift Card (if applicable) */}
        {currentShift && (
          <Card className="glass-card border-primary/30">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-medium">Active Shift</CardTitle>
                  <CardDescription>
                    Started at {new Date(currentShift.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} on {new Date(currentShift.startTime).toLocaleDateString()}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2 bg-primary-900/50 text-primary-300 px-3 py-1 rounded-full border border-primary-600/30">
                  <Clock className="h-4 w-4" />
                  <span className="text-sm font-medium capitalize">{currentShift.shiftType} Shift</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="glass-card p-4 rounded-lg border border-secondary-600/30">
                  <div className="text-xs text-secondary-300 mb-1">Opening Balance</div>
                  <div className="text-lg font-semibold text-white">
                    {formatCurrency(currentShift.openingBalance)}
                  </div>
                </div>
                <div className="sm:col-span-2 glass-card p-4 rounded-lg border border-secondary-600/30">
                  <div className="text-xs text-secondary-300 mb-1">Notes</div>
                  <div className="text-sm text-yellow-300">
                    {currentShift.handoverNotes || "No handover notes provided."}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Tabs for different views */}
        <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="history">Shift History</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-6 mt-6">
            {/* Quick stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Today's Shifts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{todayShifts.length}</div>
                  <p className="text-xs text-muted-foreground">
                    {todayShifts.filter(s => !s.endTime).length} active
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Today's Balance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${todayBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(todayBalance)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    From {todayShifts.length} shifts
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Weekly Balance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${weekBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(weekBalance)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    From {weekShifts.length} shifts
                  </p>
                </CardContent>
              </Card>
            </div>
            
            {/* Today's shifts */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium">Today's Shifts</CardTitle>
                <CardDescription>
                  All shifts for {new Date().toLocaleDateString(undefined, {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminShiftsTable 
                  shifts={todayShifts}
                  onEndShift={handleEndShift}
                  isLoading={isLoadingShifts || isLoadingUsers}
                />
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="history" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium">All Shifts</CardTitle>
                <CardDescription>
                  Complete shift history
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminShiftsTable 
                  shifts={shiftsWithAdmins}
                  onEndShift={handleEndShift}
                  isLoading={isLoadingShifts || isLoadingUsers}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Start/End Shift Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {formMode === "start" ? "Start New Shift" : "End Current Shift"}
            </DialogTitle>
            <DialogDescription>
              {formMode === "start" 
                ? "Record the opening balance and start your administrative shift."
                : "Record the closing balance and details to end your shift."}
            </DialogDescription>
          </DialogHeader>
          
          <AdminShiftForm
            mode={formMode}
            currentShift={currentShift}
            onSuccess={handleFormSuccess}
          />
        </DialogContent>
      </Dialog>
    </Layout>
  );
}