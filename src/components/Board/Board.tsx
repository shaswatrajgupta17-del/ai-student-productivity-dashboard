import React, { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragStartEvent, DragOverEvent } from '@dnd-kit/core';
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import { useTaskStore, INITIAL_COLUMNS } from '../../store/useTaskStore';
import { Column } from '../Column/Column';
import { TaskCard } from '../TaskCard/TaskCard';
import type { Task } from '../../types';

interface BoardProps {
  onEditTask: (task: Task) => void;
}

export const Board: React.FC<BoardProps> = ({ onEditTask }) => {
  const { tasks, reorderTasks, searchQuery, moveTask, sortOption } = useTaskStore();
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Filter tasks based on searchQuery
  let finalTasks = tasks.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.subject?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Apply sorting
  if (sortOption === 'Priority') {
    const pScore = { High: 3, Medium: 2, Low: 1 };
    finalTasks = [...finalTasks].sort((a, b) => pScore[b.priority] - pScore[a.priority]);
  } else if (sortOption === 'Deadline') {
    finalTasks = [...finalTasks].sort((a, b) => {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate - b.dueDate;
    });
  }

  const getTaskById = (id: string) => tasks.find((t) => t.id === id);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = getTaskById(active.id as string);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const isActiveTask = active.data.current?.type === 'Task';
    const isOverTask = over.data.current?.type === 'Task';
    const isOverColumn = over.data.current?.type === 'Column';

    if (!isActiveTask) return;

    if (isActiveTask && isOverTask) {
      const activeIndex = tasks.findIndex((t) => t.id === activeId);
      const overIndex = tasks.findIndex((t) => t.id === overId);
      
      if (tasks[activeIndex].columnId !== tasks[overIndex].columnId) {
        // Move across columns, handled during drag for smooth visuals
        moveTask(activeId, tasks[overIndex].columnId);
      } else {
        reorderTasks(arrayMove(tasks, activeIndex, overIndex));
      }
    } else if (isActiveTask && isOverColumn) {
      const activeIndex = tasks.findIndex((t) => t.id === activeId);
      if (tasks[activeIndex].columnId !== overId) {
        moveTask(activeId, overId);
      }
    }
  };

  const handleDragEnd = () => {
    setActiveTask(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="board-container">
        {INITIAL_COLUMNS.map((col) => {
          const tasksInCol = finalTasks.filter((t) => t.columnId === col.id);
          return (
            <Column
              key={col.id}
              column={col}
              tasks={tasksInCol}
              onTaskClick={onEditTask}
            />
          );
        })}
      </div>

      {/** Portals the active drag overlay for smooth UI **/}
      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} onClick={() => {}} /> : null}
      </DragOverlay>
    </DndContext>
  );
};
