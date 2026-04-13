import React from 'react';
import { ProductivityChart } from './ProductivityChart';
import { useTaskStore } from '../../store/useTaskStore';

export const Overview: React.FC = () => {
  const { stats, tasks } = useTaskStore();

  const getUrgentTask = () => {
    const pendingTasks = tasks.filter(t => t.columnId !== 'done');
    if (pendingTasks.length === 0) return null;

    const now = Date.now();
    const overdueTasks = pendingTasks.filter(t => t.dueDate && t.dueDate < now);
    if (overdueTasks.length > 0) {
      return overdueTasks.sort((a, b) => {
        const priorityScore = { High: 3, Medium: 2, Low: 1 };
        return priorityScore[b.priority] - priorityScore[a.priority];
      })[0];
    }

    const tasksWithDeadline = pendingTasks.filter(t => t.dueDate).sort((a, b) => a.dueDate! - b.dueDate!);
    if (tasksWithDeadline.length > 0) {
        return tasksWithDeadline[0];
    }

    return pendingTasks.sort((a, b) => {
        const priorityScore = { High: 3, Medium: 2, Low: 1 };
        return priorityScore[b.priority] - priorityScore[a.priority];
    })[0];
  };

  const urgentTask = getUrgentTask();

  return (
    <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem', flex: 1, overflowY: 'auto' }}>
      
      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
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
      </div>

      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
        <ProductivityChart />
        
        <div className="dash-card" style={{ flex: 1, minWidth: '350px', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
          <h3 style={{ fontSize: '0.875rem', color: 'var(--primary-brand)', marginBottom: '1.5rem', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            ✨ Smart Suggestion
          </h3>
          {urgentTask ? (
              <div style={{ background: 'var(--bg-color)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
                  <p style={{ fontSize: '0.95rem', marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>You should focus on:</p>
                  <div style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem' }}>{urgentTask.title}</div>
                  
                  {urgentTask.description && (
                     <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                       {urgentTask.description}
                     </div>
                  )}

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className={`task-badge ${urgentTask.priority === 'High' ? 'badge-cat-assignment' : 'badge-cat-study'}`} style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
                         {urgentTask.priority} Priority
                      </span>
                      {urgentTask.subject && (
                        <span className="task-badge badge-subject">{urgentTask.subject}</span>
                      )}
                      
                      {urgentTask.dueDate && (
                        <span className={`task-timer ${urgentTask.dueDate < Date.now() ? 'text-urgent pulse-ring' : ''}`} style={{ fontSize: '0.75rem', fontWeight: 600, marginLeft: 'auto', background: 'var(--bg-secondary)', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                           ⏱️ {urgentTask.dueDate < Date.now() ? 'Overdue' : new Date(urgentTask.dueDate).toLocaleDateString()}
                        </span>
                      )}
                  </div>
              </div>
          ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
                  <div style={{ fontWeight: 600, fontSize: '1.1rem', color: 'var(--text-primary)' }}>You're all caught up!</div>
                  <div style={{ marginTop: '0.5rem' }}>Take a break or add new assignments to get ahead.</div>
              </div>
          )}
        </div>
      </div>
      
    </div>
  );
};
