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
  ReferenceLine,
  Cell
} from 'recharts';
import { CalculationResult } from '../types';

interface ValuationChartProps {
  data: CalculationResult;
}

const ValuationChart: React.FC<ValuationChartProps> = ({ data }) => {
  const chartData = [
    {
      name: 'Base Case',
      value: data.baseTV,
      fill: '#94a3b8', // slate-400
    },
    {
      name: 'Carbon Adjusted',
      value: data.adjustedTV,
      fill: '#10b981', // emerald-500
    },
  ];

  const formatCurrencyShort = (value: number) => {
    if (value >= 1000000) return `£${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `£${(value / 1000).toFixed(0)}k`;
    return `£${value}`;
  };

  return (
    <div className="h-[300px] w-full bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-500 mb-4 uppercase tracking-wider">Valuation Impact Visualization</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#64748b', fontSize: 12 }} 
            dy={10}
          />
          <YAxis 
            tickFormatter={formatCurrencyShort} 
            axisLine={false} 
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 12 }}
          />
          <Tooltip 
            cursor={{ fill: '#f1f5f9' }}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            formatter={(value: number) => [`£${value.toLocaleString()}`, 'Terminal Value']}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={60}>
             {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
          </Bar>
          <ReferenceLine y={data.baseTV} stroke="#94a3b8" strokeDasharray="3 3" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ValuationChart;