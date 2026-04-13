import React, { useMemo } from 'react';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import type { Task, ColumnType } from '../../types';
import { TaskCard } from '../TaskCard/TaskCard';

interface ColumnProps {
  column: ColumnType;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

const ColumnComponent: React.FC<ColumnProps> = ({ column, tasks, onTaskClick }) => {
  const taskIds = useMemo(() => tasks.map((t) => t.id), [tasks]);

  const { setNodeRef } = useDroppable({
    id: column.id,
    data: {
      type: 'Column',
      column,
    },
  });

  return (
    <div className="column">
      <div className="column-header">
        <div className="column-title">
          {column.title}
          <span className="task-count">{tasks.length}</span>
        </div>
      </div>
      
      <div ref={setNodeRef} className="column-body">
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onClick={onTaskClick} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};

export const Column = React.memo(ColumnComponent);
