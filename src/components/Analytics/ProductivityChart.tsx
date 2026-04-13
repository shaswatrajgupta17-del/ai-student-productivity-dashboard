import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTaskStore } from '../../store/useTaskStore';

export const ProductivityChart: React.FC = () => {
  const { stats, theme } = useTaskStore();

  const chartData = useMemo(() => {
    const data = [];
    // Generate the last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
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
  const textColor = theme === 'dark' ? '#9ca3af' : '#4b5563';

  return (
    <div className="dash-card" style={{ height: '300px', flex: 1, minWidth: '350px' }}>
      <h3 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '1.5rem', fontWeight: 600 }}>
        Weekly Productivity Activity
      </h3>
      <div style={{ flex: 1, width: '100%' }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={primaryColor} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={primaryColor} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
            <XAxis dataKey="name" stroke={textColor} fontSize={12} tickLine={false} axisLine={false} dy={10} />
            <YAxis stroke={textColor} fontSize={12} tickLine={false} axisLine={false} dx={-10} allowDecimals={false} />
            <Tooltip 
              contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
              itemStyle={{ color: 'var(--text-primary)' }}
            />
            <Area type="monotone" dataKey="completed" stroke={primaryColor} strokeWidth={3} fillOpacity={1} fill="url(#colorCompleted)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
