import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTaskStore } from '../../store/useTaskStore';

export const ProductivityChart: React.FC = () => {
  const { stats, theme } = useTaskStore();

  const chartData = useMemo(() => {
    const data = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const shortName = d.toLocaleDateString('en-US', { weekday: 'short' });
      
      data.push({
        name: i === 0 ? 'Today' : shortName,
        completed: stats.completedHistory[dateStr] || 0
      });
    }
    return data;
  }, [stats.completedHistory]);

  const primaryColor = '#3b82f6';
  const textColor = theme === 'dark' ? '#94a3b8' : '#64748b';
  const gridColor = theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

  return (
    <div className="glass-card flex min-w-[350px] flex-1 flex-col p-6 h-[350px]">
      <div className="mb-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Completion Rate
        </h3>
        <p className="text-xs text-slate-400">Your task activity for the last 7 days</p>
      </div>
      
      <div className="flex-1 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={primaryColor} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={primaryColor} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis 
              dataKey="name" 
              stroke={textColor} 
              fontSize={10} 
              tickLine={false} 
              axisLine={false} 
              dy={10} 
              fontWeight={600}
            />
            <YAxis 
              stroke={textColor} 
              fontSize={10} 
              tickLine={false} 
              axisLine={false} 
              dx={-10} 
              allowDecimals={false} 
              fontWeight={600}
            />
            <Tooltip 
              contentStyle={{ 
                background: theme === 'dark' ? '#0f172a' : '#fff', 
                border: theme === 'dark' ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '600'
              }}
              itemStyle={{ color: primaryColor }}
            />
            <Area 
              type="monotone" 
              dataKey="completed" 
              stroke={primaryColor} 
              strokeWidth={4} 
              fillOpacity={1} 
              fill="url(#colorCompleted)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
