import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth, registerSchema, HierarchyVerifyResponse } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { 
  CheckCircle2,
  AlertCircle,
  Loader2, 
  CreditCard, 
  UserCheck,
  Network,
  ChevronRight,
  ChevronLeft
} from "lucide-react";
import { Logo } from "@/components/ui/logo";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<string>("login");
  const { user, loginMutation, registerMutation, verifyHierarchyMutation, hierarchyData } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [registrationStep, setRegistrationStep] = useState<"info" | "verify" | "complete">("info");

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  // Login form
  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onLoginSubmit = (data: LoginFormValues) => {
    loginMutation.mutate(data);
  };

  // Registration form
  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      password: "",
      confirmPassword: "",
      fullname: "",
      email: "",
      contactNumber: "",
      teamName: "",
      role: "player",
    },
  });
  
  // Update the role field when hierarchyData changes
  useEffect(() => {
    if (hierarchyData && hierarchyData.success) {
      // Set the suggested role from the API
      registerForm.setValue("role", hierarchyData.suggested_role);
    }
  }, [hierarchyData, registerForm]);

  // Verify user hierarchy first, then proceed to registration
  const onVerifyHierarchy = () => {
    const { username, role } = registerForm.getValues();
    
    if (!username) {
      toast({
        title: "Username required",
        description: "Please enter a username to verify",
        variant: "destructive"
      });
      return;
    }
    
    // Call the hierarchy verification endpoint
    verifyHierarchyMutation.mutate({
      username,
      isAgent: role !== "player"
    }, {
      onSuccess: () => {
        setRegistrationStep("complete");
      }
    });
  };

  const onRegisterSubmit = (data: RegisterFormValues) => {
    if (registrationStep === "info") {
      setRegistrationStep("verify");
    } else if (registrationStep === "complete") {
      registerMutation.mutate(data);
    }
  };
  
  const getRegisterContent = () => {
    if (registrationStep === "info") {
      // Step 1: Collect basic user info
      return (
        <Form {...registerForm}>
          <form
            onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={registerForm.control}
                name="fullname"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your full name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input placeholder="Casino username (required)" {...field} />
                    </FormControl>
                    <FormDescription>
                      Your casino system username
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={registerForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input 
                        type="email" 
                        placeholder="Enter your email" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="contactNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Number</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter your contact number" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={registerForm.control}
                name="teamName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Team Name</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Optional: Enter your team name" 
                        {...field} 
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="player">Player</SelectItem>
                        <SelectItem value="agent">Agent</SelectItem>
                        <SelectItem value="area_manager">Area Manager</SelectItem>
                        <SelectItem value="city_manager">City Manager</SelectItem>
                        <SelectItem value="regional_manager">Regional Manager</SelectItem>
                        <SelectItem value="country_manager">Country Manager</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Select your role in the hierarchy (higher roles require approval)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={registerForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Create a password"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Confirm your password"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <Button
              type="submit"
              className="w-full"
              disabled={registerMutation.isPending}
            >
              Continue to Verification <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </form>
        </Form>
      );
    } else if (registrationStep === "verify") {
      // Step 2: Verify user exists in casino system
      return (
        <div className="space-y-4">
          <Alert className="bg-yellow-50 border-yellow-200">
            <AlertCircle className="h-4 w-4 text-yellow-600" />
            <AlertTitle className="text-yellow-700">Verification Required</AlertTitle>
            <AlertDescription className="text-yellow-700">
              Before you can register, we need to verify your account with our casino system.
              This ensures you're part of our network.
            </AlertDescription>
          </Alert>
          
          <div className="p-4 border rounded-md bg-slate-50">
            <div className="flex justify-between items-center mb-4">
              <div>
                <p className="font-medium">Username:</p>
                <p className="text-lg">{registerForm.getValues("username")}</p>
              </div>
              <div>
                <p className="font-medium">Role:</p>
                <p className="text-lg capitalize">{registerForm.getValues("role")}</p>
              </div>
            </div>
            
            <p className="text-sm text-muted-foreground mb-4">
              This will check if you are in our network under one of our managers: Bossmarc747, Teammarc, or Marcthepogi
            </p>
          </div>
          
          <div className="flex space-x-2">
            <Button 
              type="button" 
              variant="outline"
              onClick={() => setRegistrationStep("info")}
              className="flex-1"
            >
              <ChevronLeft className="h-4 w-4 mr-1" /> Back
            </Button>
            
            <Button 
              type="button" 
              onClick={onVerifyHierarchy}
              className="flex-1"
              disabled={verifyHierarchyMutation.isPending}
            >
              {verifyHierarchyMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <UserCheck className="mr-2 h-4 w-4" />
                  Verify Account
                </>
              )}
            </Button>
          </div>
        </div>
      );
    } else {
      // Step 3: Show verification result and allow registration
      return (
        <div className="space-y-4">
          {hierarchyData && (
            <>
              <Alert className="bg-green-50 border-green-200">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertTitle className="text-green-700">Verification Successful!</AlertTitle>
                <AlertDescription className="text-green-700">
                  Your account has been verified in the system.
                </AlertDescription>
              </Alert>
              
              <div className="p-4 border rounded-md bg-slate-50">
                <div className="mb-3">
                  <h4 className="font-medium text-sm text-muted-foreground">Manager Level:</h4>
                  <p className="text-sm">{hierarchyData.role_level}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground">Available Roles:</h4>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {hierarchyData.valid_roles.map(role => (
                      <span key={role} className="px-2 py-1 bg-primary-100 text-primary-800 rounded text-xs">
                        {role.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              
              <Form {...registerForm}>
                <form
                  onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
                  className="space-y-4"
                >
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={registerMutation.isPending}
                  >
                    {registerMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Registering...
                      </>
                    ) : (
                      "Complete Registration"
                    )}
                  </Button>
                </form>
              </Form>
            </>
          )}
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-secondary-50 to-primary-50 p-4">
      <div className="flex flex-col lg:flex-row w-full max-w-6xl rounded-2xl shadow-2xl overflow-hidden">
        <div className="lg:w-1/2 bg-white p-8 lg:p-12">
          <div className="flex items-center space-x-3 mb-8">
            <Logo height={60} width={60} />
            <span className="font-bold text-2xl bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-primary-400">TMPay</span>
          </div>

          <Tabs defaultValue="login" value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 mb-8 p-1 bg-secondary-100/50">
              <TabsTrigger value="login" className="rounded-md text-sm">Login</TabsTrigger>
              <TabsTrigger value="register" className="rounded-md text-sm">Register</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login">
              <Card>
                <CardHeader>
                  <CardTitle>Login to your account</CardTitle>
                  <CardDescription>
                    Enter your credentials to access the transaction manager.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...loginForm}>
                    <form
                      onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                      className="space-y-4"
                    >
                      <FormField
                        control={loginForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Username</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your username" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={loginForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                              <Input
                                type="password"
                                placeholder="Enter your password"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button
                        type="submit"
                        className="w-full"
                        disabled={loginMutation.isPending}
                      >
                        {loginMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Logging in...
                          </>
                        ) : (
                          "Login"
                        )}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
                <CardFooter className="flex justify-center">
                  <Button
                    variant="link"
                    onClick={() => setActiveTab("register")}
                  >
                    Don't have an account? Register
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
            
            <TabsContent value="register">
              <Card>
                <CardHeader>
                  <CardTitle>Create an account</CardTitle>
                  <CardDescription>
                    Register to start using the TMPay transaction manager.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {getRegisterContent()}
                </CardContent>
                <CardFooter className="flex justify-center">
                  <Button
                    variant="link"
                    onClick={() => setActiveTab("login")}
                  >
                    Already have an account? Login
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
        
        <div className="hidden lg:block lg:w-1/2 bg-gradient-to-r from-primary-600 to-primary-700 p-12 text-white">
          <div className="h-full flex flex-col justify-center">
            <div className="flex items-center space-x-4 mb-8">
              <Logo height={80} width={80} className="bg-white p-2 rounded-lg" />
              <h2 className="text-3xl font-bold">TMPay</h2>
            </div>
            <h3 className="text-2xl font-bold mb-4">Transaction Manager</h3>
            <p className="text-lg mb-8">
              Streamline and automate deposit and withdrawal processes for agents and players in your casino network.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-start space-x-3">
                <div className="bg-white/20 rounded-full p-2">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Efficient Transaction Processing</h3>
                  <p className="text-sm text-white/80">
                    Submit deposit and withdrawal requests with ease and track their status in real-time.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="bg-white/20 rounded-full p-2">
                  <Network className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Hierarchy Management</h3>
                  <p className="text-sm text-white/80">
                    Access controls based on your role within the casino's organization structure.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}