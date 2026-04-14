import type { Task } from '../../types';

/**
 * Utility functions for computing dashboard analytics and chart data.
 */

export const getOverdueCount = (tasks: Task[]): number => {
  const now = Date.now();
  return tasks.filter(t => t.columnId !== 'done' && t.dueDate && t.dueDate < now).length;
};

export const getStatusDistribution = (tasks: Task[]) => {
  const counts = {
    'To Do': 0,
    'In Progress': 0,
    'Done': 0
  };

  tasks.forEach(t => {
    if (t.columnId === 'todo') counts['To Do']++;
    else if (t.columnId === 'in-progress') counts['In Progress']++;
    else if (t.columnId === 'done') counts['Done']++;
  });

  return [
    { name: 'To Do', value: counts['To Do'] },
    { name: 'In Progress', value: counts['In Progress'] },
    { name: 'Done', value: counts['Done'] }
  ];
};

export const getSubjectDistribution = (tasks: Task[]) => {
  const subjects: Record<string, { total: number, completed: number }> = {};

  tasks.forEach(t => {
    const s = t.subject || 'Other';
    if (!subjects[s]) subjects[s] = { total: 0, completed: 0 };
    subjects[s].total++;
    if (t.columnId === 'done') subjects[s].completed++;
  });

  return Object.entries(subjects).map(([name, stats]) => ({
    name,
    total: stats.total,
    completed: stats.completed
  })).sort((a, b) => b.total - a.total).slice(0, 5);
};

export const getProductivityInsights = (tasks: Task[]) => {
  const overdueCount = getOverdueCount(tasks);
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.columnId === 'done').length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  let highlight = "You're on track!";
  if (overdueCount > 2) highlight = "Pay attention to your deadlines.";
  else if (completionRate > 80) highlight = "Exceptional completion rate this week!";

  return {
    completionRate,
    overdueCount,
    highlight,
    mostFocusSubject: getSubjectDistribution(tasks)[0]?.name || 'None'
  };
};
