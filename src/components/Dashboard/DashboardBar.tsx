import React from 'react';
import { useTaskStore } from '../../store/useTaskStore';

export const DashboardBar: React.FC = () => {
  const { stats, tasks } = useTaskStore();

  const getUrgentTask = () => {
    // Priority: Overdue -> High Priority Due Soon -> High Priority
    // Only tasks in 'todo' or 'in-progress'
    const pendingTasks = tasks.filter(t => t.columnId !== 'done');
    if (pendingTasks.length === 0) return null;

    const now = Date.now();
    const overdueTasks = pendingTasks.filter(t => t.dueDate && t.dueDate < now);
    if (overdueTasks.length > 0) {
      // Return highest priority overdue
      return overdueTasks.sort((a, b) => {
        const priorityScore = { High: 3, Medium: 2, Low: 1 };
        return priorityScore[b.priority] - priorityScore[a.priority];
      })[0];
    }

    const tasksWithDeadline = pendingTasks.filter(t => t.dueDate).sort((a, b) => a.dueDate! - b.dueDate!);
    if (tasksWithDeadline.length > 0) {
        return tasksWithDeadline[0];
    }

    // fallback to highest priority
    return pendingTasks.sort((a, b) => {
        const priorityScore = { High: 3, Medium: 2, Low: 1 };
        return priorityScore[b.priority] - priorityScore[a.priority];
    })[0];
  };

  const urgentTask = getUrgentTask();

  return (
    <div className="dashboard-bar glass" style={{ margin: '2rem 2rem 0', padding: '1.5rem', borderRadius: '12px', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
      
      <div className="dash-card" style={{ flex: 1, minWidth: '250px' }}>
        <h3 style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Daily Streak
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '2.5rem' }}>🔥</span>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats.streak} Days</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Keep it burning!</div>
          </div>
        </div>
      </div>

      <div className="dash-card" style={{ flex: 1, minWidth: '250px' }}>
        <h3 style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Completion Today
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '2.5rem' }}>✅</span>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats.tasksCompletedToday} Tasks</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Finished today</div>
          </div>
        </div>
      </div>

      <div className="dash-card smart-suggestion" style={{ flex: 2, minWidth: '350px', background: 'rgba(59, 130, 246, 0.1)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
        <h3 style={{ fontSize: '0.875rem', color: 'var(--primary-brand)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          ✨ Smart Suggestion
        </h3>
        {urgentTask ? (
            <div>
                <p style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>You should focus on:</p>
                <div style={{ fontWeight: 600 }}>{urgentTask.title}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    {urgentTask.subject ? `${urgentTask.subject} • ` : ''}{urgentTask.priority} Priority
                </div>
            </div>
        ) : (
            <div style={{ color: 'var(--text-secondary)', fontStyle: 'italic', marginTop: '0.5rem' }}>
                You're all caught up! Take a break or add new assignments.
            </div>
        )}
      </div>

    </div>
  );
};
