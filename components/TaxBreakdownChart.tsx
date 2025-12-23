import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { AnnualResult } from '../types';

interface Props {
  data: AnnualResult;
}

const COLORS = ['#10B981', '#3B82F6', '#EF4444', '#F59E0B']; // Green (Net), Blue (Fund/Ins), Red (Tax)

const TaxBreakdownChart: React.FC<Props> = ({ data }) => {
  // Data for Monthly Trends
  const monthlyData = data.monthlyData.map(m => ({
    name: `${m.month}月`,
    net: parseFloat(m.netIncome.toFixed(0)),
    tax: parseFloat(m.taxMonthly.toFixed(0)),
    deductions: parseFloat((m.preTaxDeductions).toFixed(0))
  }));

  // Data for Annual Distribution Pie
  const annualDistData = [
    { name: '到手收入', value: data.totalNet },
    { name: '五险一金', value: data.totalSocialInsurance + data.totalHousingFund },
    { name: '个人所得税', value: data.totalTax },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">月度收入构成 (Monthly Breakdown)</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={monthlyData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              stackOffset="sign"
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={{fontSize: 12}} stroke="#9CA3AF" />
              <YAxis tick={{fontSize: 12}} stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
              />
              <Legend />
              <Bar dataKey="net" name="税后收入" stackId="a" fill="#10B981" radius={[0, 0, 4, 4]} />
              <Bar dataKey="deductions" name="五险一金" stackId="a" fill="#3B82F6" />
              <Bar dataKey="tax" name="个税" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">年度资金去向 (Annual Distribution)</h3>
        <div className="h-64 w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={annualDistData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {annualDistData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4 text-center text-sm">
           <div>
              <p className="text-gray-500">到手总额</p>
              <p className="font-bold text-emerald-600">¥{data.totalNet.toLocaleString()}</p>
           </div>
           <div>
              <p className="text-gray-500">五险一金</p>
              <p className="font-bold text-blue-600">¥{(data.totalSocialInsurance + data.totalHousingFund).toLocaleString()}</p>
           </div>
           <div>
              <p className="text-gray-500">个税总额</p>
              <p className="font-bold text-red-600">¥{data.totalTax.toLocaleString()}</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default TaxBreakdownChart;