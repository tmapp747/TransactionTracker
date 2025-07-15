import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bell, User, LogOut, Settings } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { Notification } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Logo } from "@/components/ui/logo";

type HeaderProps = {
  title: string;
};

export function Header({ title }: HeaderProps) {
  const { user, logoutMutation } = useAuth();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  
  const { data: notifications = [] } = useQuery<Notification[], Error>({
    queryKey: ["/api/notifications"],
    enabled: !!user,
  });
  
  const unreadCount = notifications.filter(n => !n.read).length;
  
  const handleLogout = () => {
    logoutMutation.mutate();
  };
  
  const markAsRead = async (id: number) => {
    try {
      await apiRequest("PATCH", `/api/notifications/${id}/read`, {});
      // Refetch notifications
      // queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    } catch (error) {
      console.error("Failed to mark notification as read", error);
    }
  };
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <header className="glass-header sticky top-0 z-50">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-3">
          <Logo height={50} width={50} />
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold gradient-text">TMpay</h1>
            <p className="text-sm text-yellow-300">{title}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <DropdownMenu 
            open={isNotificationsOpen} 
            onOpenChange={setIsNotificationsOpen}
          >
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative glass-card hover:shadow-neon-blue">
                <Bell className="h-5 w-5 text-yellow-300" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center shadow-neon-red">
                    {unreadCount}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 glass-card">
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notifications.length === 0 ? (
                <div className="py-4 px-2 text-center text-muted-foreground">
                  No notifications
                </div>
              ) : (
                notifications.slice(0, 5).map((notification) => (
                  <DropdownMenuItem 
                    key={notification.id} 
                    onClick={() => markAsRead(notification.id)}
                    className={`cursor-pointer py-2 ${notification.read ? 'opacity-60' : ''}`}
                  >
                    <div className="flex items-start space-x-2">
                      <div className={`w-2 h-2 rounded-full mt-1.5 ${notification.read ? 'bg-muted' : 'bg-primary'}`} />
                      <div>
                        <p className="text-sm">{notification.message}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(notification.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </DropdownMenuItem>
                ))
              )}
              {notifications.length > 5 && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/notifications" className="w-full text-center text-primary text-sm">
                      View all notifications
                    </Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className="flex items-center space-x-2 cursor-pointer glass-card hover:shadow-neon-green p-2 rounded-lg">
                <Avatar className="border-2 border-neon-green">
                  <AvatarFallback className="bg-green-600 text-white font-bold">
                    {user ? getInitials(user.fullname) : 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:flex flex-col">
                  <span className="text-sm font-medium text-yellow-300">{user?.fullname}</span>
                  <Badge variant="outline" className="text-xs border-neon-blue text-blue-300">
                    {user?.role ? user.role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') : 'Guest'}
                  </Badge>
                </div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="glass-card">
              <DropdownMenuLabel className="text-yellow-300">My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile" className="cursor-pointer flex items-center text-white hover:text-neon-blue">
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings" className="cursor-pointer flex items-center text-white hover:text-neon-blue">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-400 hover:text-neon-red">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
