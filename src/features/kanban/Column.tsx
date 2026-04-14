import React from 'react';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { MoreHorizontal } from 'lucide-react';
import type { Task, ColumnType } from '../../types';
import { TaskCard } from './TaskCard';

interface ColumnProps {
  /** The column configuration (id, title). */
  column: ColumnType;
  /** List of tasks currently in this column. */
  tasks: Task[];
  /** Callback triggered when a task card is clicked. */
  onTaskClick: (task: Task) => void;
  /** Optional ID of a task suggested by AI to be highlighted. */
  suggestedTaskId?: string | null;
}

/**
 * A droppable column component for the Kanban board.
 * Supports task sorting and provides visual feedback when a task is dragged over.
 */
export const Column = React.memo(({ column, tasks, onTaskClick, suggestedTaskId }: ColumnProps) => {
  const { setNodeRef } = useDroppable({
    id: column.id,
    data: {
      type: 'Column',
      column,
    },
  });

  return (
    <div className="flex w-80 shrink-0 flex-col">
      <div className="mb-4 flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">
            {column.title}
          </h3>
          <span className="flex h-5 w-7 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-black text-slate-500 dark:bg-white/5 dark:text-slate-400">
            {tasks.length}
          </span>
        </div>
        <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
          <MoreHorizontal size={18} />
        </button>
      </div>

      <div
        ref={setNodeRef}
        className="flex-1 space-y-4 rounded-[2.5rem] bg-slate-100/30 p-4 transition-colors hover:bg-slate-100/50 dark:bg-white/[0.02] dark:hover:bg-white/[0.03] min-h-[400px]"
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard 
              key={task.id} 
              task={task} 
              onClick={() => onTaskClick(task)} 
              isSuggested={task.id === suggestedTaskId}
            />
          ))}
        </SortableContext>
        
        {tasks.length === 0 && (
          <div className="flex h-full min-h-[200px] items-center justify-center rounded-xl border-2 border-dashed border-slate-200/50 dark:border-white/5">
            <span className="text-xs text-slate-400 font-medium select-none">No assignments here</span>
          </div>
        )}
      </div>
    </div>
  );
});
