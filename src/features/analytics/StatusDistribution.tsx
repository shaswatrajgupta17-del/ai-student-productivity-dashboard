import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useTaskStore } from '../../store/useTaskStore';
import { getStatusDistribution } from '../../utils/analytics/analyticsUtils';

/**
 * A donut chart visualizing the distribution of tasks across different Kanban states.
 * Provides a quick snapshot of the project lifecycle.
 */
export const StatusDistribution: React.FC = () => {
  const { tasks, theme } = useTaskStore();
  const data = getStatusDistribution(tasks);

  const COLORS = {
    'To Do': '#6366f1',      // Indigo
    'In Progress': '#f59e0b', // Amber
    'Done': '#10b981'       // Emerald
  };

  const isDark = theme === 'dark';

  return (
    <div className="glass-card flex flex-col p-6 h-[350px]">
      <div className="mb-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Workload Balance
        </h3>
        <p className="text-xs text-slate-400">Task distribution by state</p>
      </div>

      <div className="flex-1 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={`cell-${entry.name}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
              ))}
            </Pie>
            <Tooltip 
               contentStyle={{ 
                 background: isDark ? '#0f172a' : '#fff', 
                 border: 'none',
                 borderRadius: '12px',
                 boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                 fontSize: '12px'
               }}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36} 
              iconType="circle"
              formatter={(value) => <span className="text-xs font-medium text-slate-500">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
