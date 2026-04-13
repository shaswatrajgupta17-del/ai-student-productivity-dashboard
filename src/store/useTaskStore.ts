import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { temporal } from 'zundo';
import type { Task, ColumnType, UserStats, SortOption } from '../types';

export const INITIAL_COLUMNS: ColumnType[] = [
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

const getTodayString = () => new Date().toISOString().split('T')[0];

interface TaskState {
  tasks: Task[];
  searchQuery: string;
  theme: 'light' | 'dark';
  sortOption: SortOption;
  stats: UserStats;
  
  // Actions
  addTask: (task: Omit<Task, 'createdAt' | 'updatedAt'>) => void;
  editTask: (id: string, updatedTask: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, toColumnId: string) => void;
  reorderTasks: (tasks: Task[]) => void;
  
  // App Config Settings
  setSearchQuery: (query: string) => void;
  setSortOption: (option: SortOption) => void;
  toggleTheme: () => void;
}

export const useTaskStore = create<TaskState>()(
  temporal(
    persist(
      (set, get) => ({
        tasks: [],
        searchQuery: '',
        theme: 'dark',
        sortOption: 'None',
        stats: {
          streak: 0,
          lastCompletedDate: '',
          tasksCompletedToday: 0,
          completedHistory: {}
        },

        addTask: (taskObj) => set((state) => ({
          tasks: [
            ...state.tasks,
            {
              ...taskObj,
              createdAt: Date.now(),
              updatedAt: Date.now()
            }
          ]
        })),

        editTask: (id, updatedTask) => set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...updatedTask, updatedAt: Date.now() } : task
          )
        })),

        deleteTask: (id) => set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id)
        })),

        moveTask: (id, toColumnId) => {
          const state = get();
          const task = state.tasks.find((t) => t.id === id);
          if (!task) return;
          
          let newStats = { ...state.stats };
          
          // Logic for streak increment
          if (task.columnId !== 'done' && toColumnId === 'done') {
            const today = getTodayString();
            
            if (newStats.lastCompletedDate !== today) {
              // Check if they completed one yesterday to maintain streak
              const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
              if (newStats.lastCompletedDate === yesterday) {
                newStats.streak += 1;
              } else if (newStats.lastCompletedDate !== today) {
                 // Started a new streak if they missed a day
                 // Wait, if lastCompletedDate was empty, streak becomes 1. If they missed days, streak resets to 1.
                 newStats.streak = 1;
              }
              newStats.lastCompletedDate = today;
              newStats.tasksCompletedToday = 1;
              newStats.completedHistory[today] = (newStats.completedHistory[today] || 0) + 1;
            } else {
              // Already bumped streak today, just count task
              newStats.tasksCompletedToday += 1;
              newStats.completedHistory[today] = (newStats.completedHistory[today] || 0) + 1;
            }
          } else if (task.columnId === 'done' && toColumnId !== 'done') {
              // User backed out of done, optionally we could decrement, but usually we just let them keep the score or decrement.
              const today = getTodayString();
              if (newStats.lastCompletedDate === today) {
                 newStats.tasksCompletedToday = Math.max(0, newStats.tasksCompletedToday - 1);
                 newStats.completedHistory[today] = Math.max(0, (newStats.completedHistory[today] || 0) - 1);
                 if (newStats.tasksCompletedToday === 0) {
                     // Could rollback streak but simple version ignores rollback
                 }
              }
          }

          set((s) => ({
            tasks: s.tasks.map((t) =>
              t.id === id ? { ...t, columnId: toColumnId, updatedAt: Date.now() } : t
            ),
            stats: newStats
          }));
        },

        reorderTasks: (newTasks) => set({
          tasks: newTasks
        }),

        setSearchQuery: (query) => set({ searchQuery: query }),
        setSortOption: (option) => set({ sortOption: option }),

        toggleTheme: () => set((state) => ({ 
          theme: state.theme === 'light' ? 'dark' : 'light' 
        })),

      }),
      {
        name: 'student-tracker-storage',
        partialize: (state) => ({ tasks: state.tasks, theme: state.theme, stats: state.stats }),
      }
    ),
    {
      partialize: (state) => ({ tasks: state.tasks }) 
    }
  )
);
