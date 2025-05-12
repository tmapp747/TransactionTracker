import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, X, User, CreditCard } from "lucide-react";

interface ActivityItem {
  id: number;
  type: "approved" | "rejected" | "user_registered" | "bank_added";
  message: string;
  time: string;
}

interface RecentActivityProps {
  activities: ActivityItem[];
}

export function RecentActivity({ activities }: RecentActivityProps) {
  const getIcon = (type: ActivityItem["type"]) => {
    switch (type) {
      case "approved":
        return <Check className="text-white" />;
      case "rejected":
        return <X className="text-white" />;
      case "user_registered":
        return <User className="text-white" />;
      case "bank_added":
        return <CreditCard className="text-white" />;
    }
  };

  const getIconBgColor = (type: ActivityItem["type"]) => {
    switch (type) {
      case "approved":
        return "bg-success";
      case "rejected":
        return "bg-destructive";
      case "user_registered":
        return "bg-primary";
      case "bank_added":
        return "bg-info";
    }
  };

  return (
    <Card className="bg-white">
      <CardHeader className="p-4 border-b border-secondary-100">
        <CardTitle className="font-semibold text-lg text-secondary-900">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="flow-root">
          <ul className="-mb-8">
            {activities.map((activity, index) => (
              <li key={activity.id}>
                <div className="relative pb-8">
                  {index < activities.length - 1 && (
                    <span
                      className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-secondary-200"
                      aria-hidden="true"
                    />
                  )}
                  <div className="relative flex space-x-3">
                    <div>
                      <span
                        className={`h-8 w-8 rounded-full ${getIconBgColor(
                          activity.type
                        )} flex items-center justify-center ring-8 ring-white`}
                      >
                        {getIcon(activity.type)}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                      <div>
                        <p
                          className="text-sm text-secondary-900"
                          dangerouslySetInnerHTML={{ __html: activity.message }}
                        />
                      </div>
                      <div className="text-right text-xs text-secondary-500">
                        <span>{activity.time}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
