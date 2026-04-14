import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useTaskStore } from '../../store/useTaskStore';
import { getSubjectDistribution } from '../../utils/analytics/analyticsUtils';

/**
 * A bar chart visualizing task volume per subject category.
 * Helps students identify which subjects are demanding the most attention.
 */
export const SubjectChart: React.FC = () => {
  const { tasks, theme } = useTaskStore();
  const data = getSubjectDistribution(tasks);

  const isDark = theme === 'dark';
  const barColor = '#3b82f6';
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
  const textColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div className="glass-card flex flex-col p-6 h-[350px]">
      <div className="mb-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Module Intensity
        </h3>
        <p className="text-xs text-slate-400">Top subjects by task count</p>
      </div>

      <div className="flex-1 w-full translate-x-[-15px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke={gridColor} />
            <XAxis type="number" hide />
            <YAxis 
              dataKey="name" 
              type="category" 
              stroke={textColor} 
              fontSize={10} 
              width={80} 
              axisLine={false} 
              tickLine={false}
              fontWeight={600}
            />
            <Tooltip 
              cursor={{ fill: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}
              contentStyle={{ 
                background: isDark ? '#0f172a' : '#fff', 
                border: 'none',
                borderRadius: '12px',
                fontSize: '12px'
              }}
            />
            <Bar dataKey="total" fill={barColor} radius={[0, 4, 4, 0]} barSize={20}>
               {data.map((_, index) => (
                 <Cell key={`cell-${index}`} fillOpacity={1 - (index * 0.15)} />
               ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
