import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

interface TransactionDistributionProps {
  data: {
    name: string;
    value: number;
    amount: string;
    color: string;
  }[];
  total: string;
}

export function TransactionDistribution({ data, total }: TransactionDistributionProps) {
  return (
    <Card className="bg-white">
      <CardHeader className="p-4 border-b border-secondary-100">
        <CardTitle className="font-semibold text-lg text-secondary-900">Transaction Distribution</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="flex items-center justify-center py-4">
          <div className="relative h-40 w-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={55}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value, name) => [`${value}%`, name]}
                  contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-xs text-secondary-500">Total</div>
                <div className="text-lg font-semibold text-secondary-900">{total}</div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mt-4">
          {data.map((item, index) => (
            <div key={index} className="flex items-center">
              <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }} />
              <div>
                <div className="text-sm font-medium text-secondary-900">{item.name}</div>
                <div className="text-xs text-secondary-500">{item.value}% ({item.amount})</div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
