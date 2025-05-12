import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertAdminShiftSchema, AdminShift } from "@shared/schema";
import {
  Form,
  FormControl,
  FormDescription,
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Clock, Calendar, DollarSign } from "lucide-react";

// Extend the schema with additional validation
const startShiftFormSchema = insertAdminShiftSchema.extend({
  shiftType: z.enum(["morning", "afternoon", "evening"]),
  openingBalance: z.string().refine(
    (val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0,
    { message: "Opening balance must be a positive number" }
  ),
});

const endShiftFormSchema = z.object({
  closingBalance: z.string().refine(
    (val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0,
    { message: "Closing balance must be a positive number" }
  ),
  cashInHand: z.string().refine(
    (val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0,
    { message: "Cash in hand must be a positive number" }
  ),
  bankBalance: z.string().refine(
    (val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0,
    { message: "Bank balance must be a positive number" }
  ),
  eWalletBalance: z.string().refine(
    (val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0,
    { message: "E-Wallet balance must be a positive number" }
  ),
  handoverNotes: z.string().optional(),
  backupFundAmount: z.string().refine(
    (val) => val === "" || (!isNaN(parseFloat(val)) && parseFloat(val) >= 0),
    { message: "Backup fund amount must be a positive number" }
  ).optional(),
});

type StartShiftFormValues = z.infer<typeof startShiftFormSchema>;
type EndShiftFormValues = z.infer<typeof endShiftFormSchema>;

interface AdminShiftFormProps {
  currentShift?: AdminShift | null;
  onSuccess: () => void;
  mode: "start" | "end";
}

export function AdminShiftForm({
  currentShift,
  onSuccess,
  mode,
}: AdminShiftFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Start shift form
  const startShiftForm = useForm<StartShiftFormValues>({
    resolver: zodResolver(startShiftFormSchema),
    defaultValues: {
      adminId: user?.id,
      shiftType: "morning",
      openingBalance: "0",
    },
  });
  
  // End shift form
  const endShiftForm = useForm<EndShiftFormValues>({
    resolver: zodResolver(endShiftFormSchema),
    defaultValues: {
      closingBalance: "0",
      cashInHand: "0",
      bankBalance: "0",
      eWalletBalance: "0",
      handoverNotes: "",
      backupFundAmount: "0",
    },
  });
  
  // Start shift mutation
  const startShiftMutation = useMutation({
    mutationFn: async (data: StartShiftFormValues) => {
      return await apiRequest("POST", "/api/admin-shifts", {
        ...data,
        openingBalance: parseFloat(data.openingBalance),
      }).then((res) => res.json());
    },
    onSuccess: () => {
      toast({
        title: "Shift started",
        description: "Your shift has been started successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin-shifts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin-shifts/current"] });
      onSuccess();
      setIsSubmitting(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error starting shift",
        description: error.message || "Failed to start shift",
        variant: "destructive",
      });
      setIsSubmitting(false);
    },
  });
  
  // End shift mutation
  const endShiftMutation = useMutation({
    mutationFn: async (data: EndShiftFormValues) => {
      if (!currentShift) throw new Error("No active shift found");
      
      return await apiRequest("PATCH", `/api/admin-shifts/${currentShift.id}/end`, {
        ...data,
        closingBalance: parseFloat(data.closingBalance),
        cashInHand: parseFloat(data.cashInHand),
        bankBalance: parseFloat(data.bankBalance),
        eWalletBalance: parseFloat(data.eWalletBalance),
        backupFundAmount: data.backupFundAmount ? parseFloat(data.backupFundAmount) : undefined,
      }).then((res) => res.json());
    },
    onSuccess: () => {
      toast({
        title: "Shift ended",
        description: "Your shift has been ended successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin-shifts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin-shifts/current"] });
      onSuccess();
      setIsSubmitting(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error ending shift",
        description: error.message || "Failed to end shift",
        variant: "destructive",
      });
      setIsSubmitting(false);
    },
  });
  
  // Submit handlers
  function onStartShiftSubmit(data: StartShiftFormValues) {
    setIsSubmitting(true);
    startShiftMutation.mutate(data);
  }
  
  function onEndShiftSubmit(data: EndShiftFormValues) {
    setIsSubmitting(true);
    endShiftMutation.mutate(data);
  }

  // Format date and time
  const formatTime = (date: Date | string) => {
    return new Date(date).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit'
    });
  };
  
  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  if (mode === "start") {
    return (
      <Form {...startShiftForm}>
        <form onSubmit={startShiftForm.handleSubmit(onStartShiftSubmit)} className="space-y-6">
          <FormField
            control={startShiftForm.control}
            name="shiftType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Shift Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select shift type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="morning">Morning Shift (6AM - 2PM)</SelectItem>
                    <SelectItem value="afternoon">Afternoon Shift (2PM - 10PM)</SelectItem>
                    <SelectItem value="evening">Evening Shift (10PM - 6AM)</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={startShiftForm.control}
            name="openingBalance"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Opening Balance</FormLabel>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <FormControl>
                    <Input 
                      {...field} 
                      type="number"
                      min="0"
                      step="0.01"
                      className="pl-10" 
                      placeholder="0.00" 
                    />
                  </FormControl>
                </div>
                <FormDescription>
                  The total amount of money at the start of your shift
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div className="bg-secondary-50 p-4 rounded-lg">
            <div className="flex items-center mb-2">
              <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Current Time:</span>
              <span className="ml-2 text-sm text-muted-foreground">
                {formatTime(new Date())}
              </span>
            </div>
            <div className="flex items-center">
              <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Today's Date:</span>
              <span className="ml-2 text-sm text-muted-foreground">
                {formatDate(new Date())}
              </span>
            </div>
          </div>
          
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onSuccess}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Starting Shift...
                </>
              ) : (
                <>Start Shift</>
              )}
            </Button>
          </div>
        </form>
      </Form>
    );
  } else {
    // End shift form
    return (
      <Form {...endShiftForm}>
        <form onSubmit={endShiftForm.handleSubmit(onEndShiftSubmit)} className="space-y-6">
          {currentShift && (
            <div className="bg-secondary-50 p-4 rounded-lg mb-6">
              <h3 className="font-medium mb-2">Current Shift Information</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Shift Type:</span>
                  <p className="font-medium capitalize">{currentShift.shiftType}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Started At:</span>
                  <p className="font-medium">{formatTime(currentShift.startTime)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Opening Balance:</span>
                  <p className="font-medium">${parseFloat(currentShift.openingBalance.toString()).toFixed(2)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Date:</span>
                  <p className="font-medium">{formatDate(currentShift.startTime)}</p>
                </div>
              </div>
            </div>
          )}
          
          <FormField
            control={endShiftForm.control}
            name="closingBalance"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Closing Balance</FormLabel>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <FormControl>
                    <Input 
                      {...field} 
                      type="number"
                      min="0"
                      step="0.01"
                      className="pl-10" 
                      placeholder="0.00" 
                    />
                  </FormControl>
                </div>
                <FormDescription>
                  The total amount of money at the end of your shift
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              control={endShiftForm.control}
              name="cashInHand"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cash In Hand</FormLabel>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input 
                        {...field} 
                        type="number"
                        min="0"
                        step="0.01"
                        className="pl-10" 
                        placeholder="0.00" 
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={endShiftForm.control}
              name="bankBalance"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bank Balance</FormLabel>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input 
                        {...field} 
                        type="number"
                        min="0"
                        step="0.01"
                        className="pl-10" 
                        placeholder="0.00" 
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={endShiftForm.control}
              name="eWalletBalance"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>E-Wallet Balance</FormLabel>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input 
                        {...field} 
                        type="number"
                        min="0"
                        step="0.01"
                        className="pl-10" 
                        placeholder="0.00" 
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          
          <FormField
            control={endShiftForm.control}
            name="backupFundAmount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Backup Fund Amount (Optional)</FormLabel>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <FormControl>
                    <Input 
                      {...field} 
                      type="number"
                      min="0"
                      step="0.01"
                      className="pl-10" 
                      placeholder="0.00" 
                    />
                  </FormControl>
                </div>
                <FormDescription>
                  Amount reserved for emergency situations
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={endShiftForm.control}
            name="handoverNotes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Handover Notes</FormLabel>
                <FormControl>
                  <Textarea 
                    {...field} 
                    placeholder="Enter notes for the next shift admin"
                    className="min-h-[100px]"
                  />
                </FormControl>
                <FormDescription>
                  Important information to convey to the next administrator
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onSuccess}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Ending Shift...
                </>
              ) : (
                <>End Shift</>
              )}
            </Button>
          </div>
        </form>
      </Form>
    );
  }
}