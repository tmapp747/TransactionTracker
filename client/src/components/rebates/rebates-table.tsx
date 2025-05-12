import { useState } from "react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, Pencil, Trash, MoreHorizontal } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Rebate, User } from "@shared/schema";

interface RebatesTableProps {
  rebatesData: Array<Rebate & { 
    user?: User;
    rebatesGiven?: number;
    rebatesTaken?: number;
    balance?: number;
  }>;
  onEdit: (rebate: Rebate) => void;
  onDelete: (id: number) => void;
  isLoading?: boolean;
}

export function RebatesTable({
  rebatesData,
  onEdit,
  onDelete,
  isLoading = false,
}: RebatesTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [rebateToDelete, setRebateToDelete] = useState<Rebate | null>(null);
  
  const filteredRebates = rebatesData.filter(rebate => {
    const user = rebate.user;
    if (!user) return true;
    
    return (
      user.fullname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };
  
  const getAvatarColor = (index: number) => {
    const colors = [
      "bg-primary-100 text-primary-700",
      "bg-success bg-opacity-20 text-success",
      "bg-accent-400 bg-opacity-20 text-accent-600",
      "bg-danger bg-opacity-20 text-danger",
      "bg-secondary-100 text-secondary-700"
    ];
    return colors[index % colors.length];
  };
  
  const formatCurrency = (amount: number = 0) => {
    return `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };
  
  const handleDelete = (rebate: Rebate) => {
    setRebateToDelete(rebate);
  };
  
  const confirmDelete = () => {
    if (rebateToDelete) {
      onDelete(rebateToDelete.id);
      setRebateToDelete(null);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search agents..."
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
              <TableHead>Agent</TableHead>
              <TableHead className="text-right">Rebate %</TableHead>
              <TableHead className="text-right">Rebates Given</TableHead>
              <TableHead className="text-right">Rebates Taken</TableHead>
              <TableHead className="text-right">Balance</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <div className="space-y-1">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right"><Skeleton className="h-4 w-12 ml-auto" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredRebates.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  {searchTerm ? "No rebates found matching your search." : "No rebates configured yet."}
                </TableCell>
              </TableRow>
            ) : (
              filteredRebates.map((rebate, index) => {
                const user = rebate.user;
                return (
                  <TableRow key={rebate.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className={getAvatarColor(index)}>
                          <AvatarFallback>
                            {user ? getInitials(user.fullname) : "??"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{user ? user.fullname : `Agent ID: ${rebate.userId}`}</div>
                          {user && (
                            <div className="text-xs text-muted-foreground">
                              {user.email}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="font-medium">{rebate.percentage}%</div>
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(rebate.rebatesGiven || 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(rebate.rebatesTaken || 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-medium text-success">
                        {formatCurrency(rebate.balance || 0)}
                      </span>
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
                          <DropdownMenuItem onClick={() => onEdit(rebate)}>
                            <Pencil className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDelete(rebate)} 
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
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
      
      <AlertDialog 
        open={!!rebateToDelete}
        onOpenChange={(open) => !open && setRebateToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Rebate Configuration</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this rebate configuration? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
