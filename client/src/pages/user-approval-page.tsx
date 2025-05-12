import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { User } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { 
  CheckCircle2, 
  XCircle, 
  User as UserIcon, 
  Clock, 
  Filter, 
  RefreshCw 
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';

export default function UserApprovalPage() {
  const { toast } = useToast();
  const [approvalStatus, setApprovalStatus] = useState<string | undefined>('pending');
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectionUserId, setRejectionUserId] = useState<number | null>(null);

  // Query to fetch users based on approval status
  const { data: users, isLoading, isError, refetch } = useQuery<User[]>({
    queryKey: ['/api/users', { approved: approvalStatus }],
    queryFn: async () => {
      const url = approvalStatus 
        ? `/api/users?approved=${approvalStatus}` 
        : '/api/users';
      const res = await apiRequest('GET', url);
      return await res.json();
    }
  });

  // Mutation to approve a user
  const approveMutation = useMutation({
    mutationFn: async (userId: number) => {
      const res = await apiRequest('PATCH', `/api/users/${userId}/approve`);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: 'User approved',
        description: 'The user has been approved and notified',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to approve user',
        description: error.message,
        variant: 'destructive',
      });
    }
  });

  // Mutation to reject a user
  const rejectMutation = useMutation({
    mutationFn: async ({ userId, reason }: { userId: number, reason: string }) => {
      const res = await apiRequest('PATCH', `/api/users/${userId}/reject`, { reason });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: 'User rejected',
        description: 'The user has been notified of the rejection',
      });
      setRejectionUserId(null);
      setRejectionReason('');
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to reject user',
        description: error.message,
        variant: 'destructive',
      });
    }
  });

  // Handle filter change
  const handleFilterChange = (value: string) => {
    setApprovalStatus(value === 'all' ? undefined : value);
  };

  // Get registration time
  const getTimeAgo = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return formatDistanceToNow(date, { addSuffix: true });
    } catch (error) {
      return 'Unknown time';
    }
  };

  return (
    <div className="container mx-auto py-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold">User Approval Management</CardTitle>
              <CardDescription>
                Review and approve new user registrations
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select value={approvalStatus || 'all'} onValueChange={handleFilterChange}>
                <SelectTrigger className="w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  <SelectItem value="pending">Pending Approval</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                variant="outline" 
                size="icon" 
                onClick={() => refetch()} 
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : isError ? (
            <div className="text-center py-10 text-destructive">
              Failed to load users. Please try again.
            </div>
          ) : users && users.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Username</TableHead>
                  <TableHead>Full Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.username}</TableCell>
                    <TableCell>{user.fullname}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {user.role.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>{user.teamName || '-'}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-xs">{user.email}</span>
                        <span className="text-xs text-muted-foreground">{user.contactNumber}</span>
                      </div>
                    </TableCell>
                    <TableCell>{getTimeAgo(user.createdAt.toString())}</TableCell>
                    <TableCell>
                      {user.isApproved ? (
                        <Badge variant="outline" className="flex items-center gap-1 text-green-600 border-green-500">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Approved</span>
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="flex items-center gap-1 text-amber-500 border-amber-500">
                          <Clock className="h-3 w-3" />
                          <span>Pending</span>
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {!user.isApproved && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 gap-1 border-green-500 text-green-600 hover:bg-green-50"
                              onClick={() => approveMutation.mutate(user.id)}
                              disabled={approveMutation.isPending}
                            >
                              {approveMutation.isPending ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-3 w-3" />
                              )}
                              <span>Approve</span>
                            </Button>
                            
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-8 gap-1 border-red-500 text-red-600 hover:bg-red-50"
                                  onClick={() => setRejectionUserId(user.id)}
                                >
                                  <XCircle className="h-3 w-3" />
                                  <span>Reject</span>
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Reject User Registration</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will notify the user that their registration has been rejected.
                                    Please provide a reason for the rejection.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                
                                <div className="grid gap-4 py-4">
                                  <div className="grid gap-2">
                                    <Label htmlFor="rejection-reason">Rejection Reason</Label>
                                    <Input
                                      id="rejection-reason"
                                      placeholder="e.g., Invalid casino credentials, incomplete information"
                                      value={rejectionReason}
                                      onChange={(e) => setRejectionReason(e.target.value)}
                                      className="w-full"
                                    />
                                  </div>
                                </div>
                                
                                <AlertDialogFooter>
                                  <AlertDialogCancel onClick={() => setRejectionReason('')}>
                                    Cancel
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => {
                                      if (rejectionUserId) {
                                        rejectMutation.mutate({
                                          userId: rejectionUserId,
                                          reason: rejectionReason || 'No reason provided'
                                        });
                                      }
                                    }}
                                    disabled={rejectMutation.isPending}
                                    className="bg-red-600 hover:bg-red-700 focus:ring-red-500"
                                  >
                                    {rejectMutation.isPending ? (
                                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    ) : null}
                                    Reject User
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </>
                        )}
                        
                        {user.isApproved && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 gap-1"
                            disabled
                          >
                            <UserIcon className="h-3 w-3" />
                            <span>View Details</span>
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-10 text-muted-foreground">
              {approvalStatus === 'pending'
                ? "No users awaiting approval."
                : approvalStatus === 'approved'
                ? "No approved users found."
                : "No users found."}
            </div>
          )}
        </CardContent>
        <CardFooter className="border-t p-4 text-sm text-muted-foreground">
          {users && (
            <div className="flex items-center gap-1">
              <UserIcon className="h-4 w-4" />
              <span>
                {users.length} user{users.length !== 1 ? "s" : ""} {approvalStatus ? `(${approvalStatus})` : ""} found
              </span>
            </div>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}