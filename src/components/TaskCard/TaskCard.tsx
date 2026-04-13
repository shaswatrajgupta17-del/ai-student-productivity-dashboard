import React, { useState, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task } from '../../types';

interface TaskCardProps {
  task: Task;
  onClick: (task: Task) => void;
}

const TaskCardComponent: React.FC<TaskCardProps> = ({ task, onClick }) => {
  const [timeRemaining, setTimeRemaining] = useState<string>('');
  const [isOverdue, setIsOverdue] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      task,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  useEffect(() => {
    if (!task.dueDate) {
      setTimeRemaining('');
      setIsOverdue(false);
      return;
    }

    const updateTimer = () => {
      const now = Date.now();
      const diff = task.dueDate! - now;
      
      if (diff <= 0) {
        setIsOverdue(true);
        setTimeRemaining('Overdue');
      } else {
        setIsOverdue(false);
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(hours / 24);
        
        if (days > 0) {
          setTimeRemaining(`Due in ${days}d`);
        } else if (hours > 0) {
          setTimeRemaining(`Due in ${hours}h`);
        } else {
          const mins = Math.floor(diff / (1000 * 60));
          setTimeRemaining(`Due in ${mins}m`);
        }
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [task.dueDate]);

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getCategoryClass = (cat: string) => {
    switch (cat) {
      case 'Assignment': return 'badge-cat-assignment';
      case 'Study': return 'badge-cat-study';
      case 'Chore': return 'badge-cat-chore';
      default: return '';
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`task-card ${isDragging ? 'is-dragging' : ''} ${isOverdue && task.columnId !== 'done' ? 'task-overdue pulse-ring' : ''}`}
      onClick={() => onClick(task)}
    >
      <div className="task-header-row" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <span className={`task-badge ${getCategoryClass(task.category)}`}>
          {task.category}
        </span>
        {task.subject && (
           <span className="task-badge badge-subject">{task.subject}</span>
        )}
      </div>

      <div className="task-title" style={{ marginTop: '0.75rem' }}>{task.title}</div>
      
      {task.description && (
        <div className="task-desc">{task.description}</div>
      )}
      
      <div className="task-footer" style={{ marginTop: '1rem', alignItems: 'flex-end' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <span className={`task-priority ${task.priority.toLowerCase()}`} style={{ width: 'fit-content' }}>
              {task.priority} Priority
            </span>
            {timeRemaining && task.columnId !== 'done' && (
                <span className={`task-timer ${isOverdue ? 'text-urgent' : ''}`} style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                    ⏱️ {timeRemaining}
                </span>
            )}
        </div>
        <span className="task-date">{formatDate(task.updatedAt || task.createdAt)}</span>
      </div>
    </div>
  );
};

export const TaskCard = React.memo(TaskCardComponent);
