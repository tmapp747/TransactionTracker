import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { RebatesTable } from "@/components/rebates/rebates-table";
import { RebatesSummary } from "@/components/rebates/rebates-summary";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Plus } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Rebate, RebatesSummary as RebatesSummaryType, User } from "@shared/schema";

const rebateFormSchema = z.object({
  userId: z.string().min(1, "Please select a user"),
  percentage: z.number().min(0, "Percentage must be positive").max(100, "Percentage cannot exceed 100"),
});

type RebateFormValues = z.infer<typeof rebateFormSchema>;

export default function RebatesPage() {
  const [showAddRebateForm, setShowAddRebateForm] = useState(false);
  const [editingRebate, setEditingRebate] = useState<Rebate | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch rebates
  const { data: rebates = [], isLoading: isRebatesLoading } = useQuery<Rebate[], Error>({
    queryKey: ["/api/rebates"],
  });

  // Fetch rebate summaries
  const { data: rebatesSummaries = [], isLoading: isSummariesLoading } = useQuery<RebatesSummaryType[], Error>({
    queryKey: ["/api/rebates-summary"],
  });

  // Fetch users (agents only)
  const { data: users = [], isLoading: isUsersLoading } = useQuery<User[], Error>({
    queryKey: ["/api/users"],
  });

  // Filter agents only
  const agents = users.filter(user => user.role === "agent");

  // Create/Update rebate mutation
  const rebateMutation = useMutation({
    mutationFn: async (data: { userId: number; percentage: number; id?: number }) => {
      if (data.id) {
        // Update existing rebate
        await apiRequest("PATCH", `/api/rebates/${data.id}`, {
          percentage: data.percentage,
        });
      } else {
        // Create new rebate
        await apiRequest("POST", "/api/rebates", {
          userId: data.userId,
          percentage: data.percentage,
        });
      }
    },
    onSuccess: () => {
      toast({
        title: editingRebate ? "Rebate updated" : "Rebate added",
        description: editingRebate
          ? "The rebate has been updated successfully"
          : "A new rebate has been added successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/rebates"] });
      queryClient.invalidateQueries({ queryKey: ["/api/rebates-summary"] });
      handleCloseForm();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || `Failed to ${editingRebate ? "update" : "add"} the rebate`,
        variant: "destructive",
      });
    },
  });

  // Delete rebate mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/rebates/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Rebate deleted",
        description: "The rebate has been deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/rebates"] });
      queryClient.invalidateQueries({ queryKey: ["/api/rebates-summary"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete the rebate",
        variant: "destructive",
      });
    },
  });

  const form = useForm<RebateFormValues>({
    resolver: zodResolver(rebateFormSchema),
    defaultValues: {
      userId: "",
      percentage: 0,
    },
  });

  const handleEditRebate = (rebate: Rebate) => {
    setEditingRebate(rebate);
    form.setValue("userId", rebate.userId.toString());
    form.setValue("percentage", rebate.percentage);
    setShowAddRebateForm(true);
  };

  const handleDeleteRebate = (id: number) => {
    deleteMutation.mutate(id);
  };

  const handleCloseForm = () => {
    setShowAddRebateForm(false);
    setEditingRebate(null);
    form.reset();
  };

  const onSubmit = (data: RebateFormValues) => {
    rebateMutation.mutate({
      userId: parseInt(data.userId),
      percentage: data.percentage,
      ...(editingRebate && { id: editingRebate.id }),
    });
  };

  // Combine rebates with user data and rebate summaries
  const rebatesWithUserData = rebates.map(rebate => {
    const user = users.find(u => u.id === rebate.userId);
    const summary = rebatesSummaries.find(s => s.userId === rebate.userId);
    
    const rebatesGiven = summary ? parseFloat(summary.rebatesGiven) : 0;
    const rebatesTaken = summary ? parseFloat(summary.rebatesTaken) : 0;
    const balance = rebatesGiven - rebatesTaken;
    
    return {
      ...rebate,
      user,
      rebatesGiven,
      rebatesTaken,
      balance,
    };
  });

  // Sort by highest balance
  const sortedRebatesData = [...rebatesWithUserData].sort((a, b) => b.balance - a.balance);

  return (
    <Layout title="Rebates">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-secondary-900">Rebates Management</h1>
        <Button onClick={() => setShowAddRebateForm(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add New Rebate
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <Card>
            <CardHeader>
              <CardTitle>Rebates Configuration</CardTitle>
              <CardDescription>
                Manage rebate percentages for agents in your network
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RebatesTable 
                rebatesData={rebatesWithUserData}
                onEdit={handleEditRebate}
                onDelete={handleDeleteRebate}
                isLoading={isRebatesLoading || isUsersLoading}
              />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4">
          <RebatesSummary 
            rebatesData={sortedRebatesData.slice(0, 5)}
            users={users}
            isLoading={isSummariesLoading}
          />
        </div>
      </div>

      {/* Add/Edit Rebate Dialog */}
      <Dialog open={showAddRebateForm} onOpenChange={setShowAddRebateForm}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingRebate ? "Edit Rebate" : "Add New Rebate"}</DialogTitle>
            <DialogDescription>
              {editingRebate
                ? "Update the rebate percentage for this agent."
                : "Assign a rebate percentage to an agent."}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="userId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Agent</FormLabel>
                    <Select
                      disabled={!!editingRebate}
                      onValueChange={field.onChange}
                      defaultValue={field.value.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select an agent" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {agents.map((agent) => (
                          <SelectItem key={agent.id} value={agent.id.toString()}>
                            {agent.fullname}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="percentage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rebate Percentage (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleCloseForm}>
                  Cancel
                </Button>
                <Button type="submit" disabled={rebateMutation.isPending}>
                  {rebateMutation.isPending
                    ? "Saving..."
                    : editingRebate
                    ? "Update Rebate"
                    : "Add Rebate"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
