import { useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Badge, 
} from "@/components/ui/badge";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AdminShift, User } from "@shared/schema";
import { Search, MoreHorizontal, Eye, Clock, Calendar } from "lucide-react";

interface AdminShiftWithUser extends AdminShift {
  admin?: User;
}

interface AdminShiftsTableProps {
  shifts: AdminShiftWithUser[];
  onEndShift?: (shift: AdminShift) => void;
  isLoading?: boolean;
}

export function AdminShiftsTable({
  shifts,
  onEndShift,
  isLoading = false,
}: AdminShiftsTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedShift, setSelectedShift] = useState<AdminShiftWithUser | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  
  // Filter shifts based on search term
  const filteredShifts = shifts.filter(shift => {
    const admin = shift.admin;
    if (!admin) return true;
    
    return (
      admin.fullname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      admin.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shift.shiftType.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });
  
  const formatTime = (date: Date | string) => {
    return format(new Date(date), "h:mm a");
  };
  
  const formatDate = (date: Date | string) => {
    return format(new Date(date), "MMM d, yyyy");
  };
  
  const formatCurrency = (amount: number | string | null | undefined) => {
    if (amount === null || amount === undefined) return "-";
    const numAmount = typeof amount === "string" ? parseFloat(amount) : amount;
    return `$${numAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };
  
  const getShiftStatus = (shift: AdminShift) => {
    if (!shift.endTime) {
      return "active";
    }
    return "completed";
  };
  
  const getShiftDuration = (shift: AdminShift) => {
    if (!shift.endTime) {
      return formatDistanceToNow(new Date(shift.startTime), { addSuffix: false });
    }
    
    const start = new Date(shift.startTime);
    const end = new Date(shift.endTime);
    const durationMs = end.getTime() - start.getTime();
    
    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
  };
  
  const handleViewDetails = (shift: AdminShiftWithUser) => {
    setSelectedShift(shift);
    setIsDetailsOpen(true);
  };
  
  const handleEndShift = (shift: AdminShift) => {
    if (onEndShift) {
      onEndShift(shift);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search shifts..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Admin</TableHead>
              <TableHead>Shift Type</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Start Time</TableHead>
              <TableHead>End Time</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Opening Balance</TableHead>
              <TableHead>Closing Balance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredShifts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="h-24 text-center">
                  {searchTerm ? "No shifts found matching your search." : "No shifts recorded yet."}
                </TableCell>
              </TableRow>
            ) : (
              filteredShifts.map((shift) => {
                const admin = shift.admin;
                const status = getShiftStatus(shift);
                return (
                  <TableRow key={shift.id}>
                    <TableCell>
                      <div className="font-medium">
                        {admin ? admin.fullname : `Admin ID: ${shift.adminId}`}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="capitalize">{shift.shiftType}</div>
                    </TableCell>
                    <TableCell>{formatDate(shift.startTime)}</TableCell>
                    <TableCell>{formatTime(shift.startTime)}</TableCell>
                    <TableCell>
                      {shift.endTime ? formatTime(shift.endTime) : "-"}
                    </TableCell>
                    <TableCell>{getShiftDuration(shift)}</TableCell>
                    <TableCell>
                      {formatCurrency(shift.openingBalance)}
                    </TableCell>
                    <TableCell>
                      {formatCurrency(shift.closingBalance)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={status === "active" ? "default" : "outline"}
                        className={
                          status === "active"
                            ? "bg-green-100 text-green-800 hover:bg-green-100"
                            : "bg-secondary text-secondary-foreground"
                        }
                      >
                        {status === "active" ? "Active" : "Completed"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleViewDetails(shift)}>
                            <Eye className="mr-2 h-4 w-4" /> View Details
                          </DropdownMenuItem>
                          {!shift.endTime && onEndShift && (
                            <DropdownMenuItem onClick={() => handleEndShift(shift)}>
                              <Clock className="mr-2 h-4 w-4" /> End Shift
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
      
      {/* Shift Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Shift Details</DialogTitle>
            <DialogDescription>
              Detailed information about the selected shift
            </DialogDescription>
          </DialogHeader>
          
          {selectedShift && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Admin</h4>
                    <p className="text-lg font-medium">
                      {selectedShift.admin?.fullname || `Admin ID: ${selectedShift.adminId}`}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Shift Type</h4>
                    <p className="text-lg font-medium capitalize">{selectedShift.shiftType}</p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-1">Date</h4>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                        <p>{formatDate(selectedShift.startTime)}</p>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-1">Duration</h4>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                        <p>{getShiftDuration(selectedShift)}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-1">Start Time</h4>
                      <p>{formatTime(selectedShift.startTime)}</p>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-1">End Time</h4>
                      <p>{selectedShift.endTime ? formatTime(selectedShift.endTime) : "Ongoing"}</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Opening Balance</h4>
                    <p className="text-lg font-medium">{formatCurrency(selectedShift.openingBalance)}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Closing Balance</h4>
                    <p className="text-lg font-medium">
                      {selectedShift.closingBalance 
                        ? formatCurrency(selectedShift.closingBalance) 
                        : "Not closed yet"}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-1">Cash In Hand</h4>
                      <p>{formatCurrency(selectedShift.cashInHand)}</p>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-1">Bank Balance</h4>
                      <p>{formatCurrency(selectedShift.bankBalance)}</p>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-1">E-Wallet</h4>
                      <p>{formatCurrency(selectedShift.eWalletBalance)}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Backup Fund</h4>
                    <p>{formatCurrency(selectedShift.backupFundAmount)}</p>
                  </div>
                </div>
              </div>
              
              {selectedShift.handoverNotes && (
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">Handover Notes</h4>
                  <div className="border rounded-md p-3 bg-secondary-50">
                    {selectedShift.handoverNotes}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}