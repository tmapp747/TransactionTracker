import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowUpIcon, ArrowDownIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  iconBgColor: string;
  iconColor: string;
  changeValue?: string;
  changeDirection?: "up" | "down";
  changeText?: string;
  chartComponent?: ReactNode;
}

export function MetricCard({
  title,
  value,
  icon,
  iconBgColor,
  iconColor,
  changeValue,
  changeDirection,
  changeText,
  chartComponent,
}: MetricCardProps) {
  return (
    <Card className="bg-white">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-secondary-500">{title}</h3>
          <div className={`${iconBgColor} rounded-full p-2`}>
            <div className={`${iconColor}`}>
              {icon}
            </div>
          </div>
        </div>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-2xl font-semibold text-secondary-900">{value}</p>
            {changeValue && changeDirection && changeText && (
              <p 
                className={`text-sm flex items-center mt-1 ${
                  changeDirection === "up" ? "text-success" : "text-destructive"
                }`}
              >
                {changeDirection === "up" ? (
                  <ArrowUpIcon className="mr-1 h-4 w-4" />
                ) : (
                  <ArrowDownIcon className="mr-1 h-4 w-4" />
                )}
                {changeValue} {changeText}
              </p>
            )}
          </div>
          {chartComponent && (
            <div className="h-12 w-24 flex items-center justify-center">
              {chartComponent}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
