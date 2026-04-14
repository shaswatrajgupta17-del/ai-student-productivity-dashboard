import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { temporal } from 'zundo';
import { toast } from 'sonner';
import type { Task, ColumnType, UserStats, SortOption } from '../types';
import type { ChatMessage } from '../utils/gemini';

/**
 * Default columns for the Kanban board.
 */
export const INITIAL_COLUMNS: ColumnType[] = [
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

const getTodayString = () => new Date().toISOString().split('T')[0];

interface TaskState {
  // --- Data ---
  tasks: Task[];
  searchQuery: string;
  theme: 'light' | 'dark';
  sortOption: SortOption;
  stats: UserStats;
  apiKey: string; 
  chatHistory: ChatMessage[];
  
  // --- Task Actions ---
  addTask: (taskObj: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'progress' | 'tags'>) => void;
  editTask: (id: string, updatedTask: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, toColumnId: string) => void;
  reorderTasks: (tasks: Task[]) => void;
  
  // --- Global Settings Actions ---
  setSearchQuery: (query: string) => void;
  setSortOption: (option: SortOption) => void;
  setApiKey: (key: string) => void;
  toggleTheme: () => void;

  // --- AI Actions ---
  addChatMessage: (msg: ChatMessage) => void;
  clearChatHistory: () => void;
}

/**
 * Global State Management for StudentOS.
 * Powered by Zustand with persistence and undo/redo capabilities via Zundo.
 * Optimized with shallow selectors for minimal re-renders.
 */
export const useTaskStore = create<TaskState>()(
  temporal(
    persist(
      (set, get) => ({
        // --- Initial State ---
        tasks: [],
        searchQuery: '',
        theme: 'dark',
        sortOption: 'None',
        apiKey: '',
        chatHistory: [
          { role: 'model', content: "Hi! I'm your StudentOS Assistant. How can I help you organize your assignments today?" }
        ],
        stats: {
          streak: 0,
          lastCompletedDate: '',
          tasksCompletedToday: 0,
          completedHistory: {},
          points: 0
        },

        // --- Task Logic ---
        /** Adds a new task to the store and triggers a success toast. */
        addTask: (taskObj) => {
          const newTask: Task = {
            id: crypto.randomUUID(),
            ...taskObj,
            progress: 0,
            tags: [],
            createdAt: Date.now(),
            updatedAt: Date.now()
          };
          
          set((state) => ({
            tasks: [...state.tasks, newTask]
          }));
          toast.success('Assignment added!');
        },

        /** Updates a specific task by ID and refreshes the updatedAt timestamp. */
        editTask: (id, updatedTask) => {
          set((state) => ({
            tasks: state.tasks.map((task) =>
              task.id === id ? { ...task, ...updatedTask, updatedAt: Date.now() } : task
            )
          }));
          toast.info('Task updated');
        },

        /** Removes a task from the store and triggers an error toast. */
        deleteTask: (id) => {
          set((state) => ({
            tasks: state.tasks.filter((task) => task.id !== id)
          }));
          toast.error('Assignment deleted');
        },

        /** Moves a task between columns and updates user stats/points accordingly. */
        moveTask: (id, toColumnId) => {
          const state = get();
          const task = state.tasks.find((t) => t.id === id);
          if (!task || task.columnId === toColumnId) return;
          
          let newStats = { ...state.stats };
          const today = getTodayString();
          
          if (task.columnId !== 'done' && toColumnId === 'done') {
            const basePoints = 10;
            const priorityBonus = task.priority === 'High' ? 10 : task.priority === 'Medium' ? 5 : 0;
            newStats.points = (newStats.points || 0) + basePoints + priorityBonus;

            if (newStats.lastCompletedDate !== today) {
              const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
              if (newStats.lastCompletedDate === yesterday) {
                newStats.streak += 1;
              } else {
                newStats.streak = 1;
              }
              newStats.lastCompletedDate = today;
              newStats.tasksCompletedToday = 1;
            } else {
              newStats.tasksCompletedToday += 1;
            }
            newStats.completedHistory[today] = (newStats.completedHistory[today] || 0) + 1;
            toast.success(`Way to go! +${basePoints + priorityBonus} XP`);
          } 
          else if (task.columnId === 'done' && toColumnId !== 'done') {
            const basePoints = 10;
            const priorityBonus = task.priority === 'High' ? 10 : task.priority === 'Medium' ? 5 : 0;
            newStats.points = Math.max(0, (newStats.points || 0) - (basePoints + priorityBonus));

            if (newStats.lastCompletedDate === today) {
              newStats.tasksCompletedToday = Math.max(0, newStats.tasksCompletedToday - 1);
              newStats.completedHistory[today] = Math.max(0, (newStats.completedHistory[today] || 0) - 1);
            }
          }

          set((s) => ({
            tasks: s.tasks.map((t) =>
              t.id === id ? { ...t, columnId: toColumnId, updatedAt: Date.now() } : t
            ),
            stats: newStats
          }));
        },

        reorderTasks: (newTasks) => set({ tasks: newTasks }),

        // --- Settings Logic ---
        setSearchQuery: (query) => set({ searchQuery: query }),
        setSortOption: (option) => set({ sortOption: option }),
        setApiKey: (key) => {
          set({ apiKey: key });
          toast.success(key ? 'API key saved' : 'API key cleared');
        },
        toggleTheme: () => set((state) => ({ 
          theme: state.theme === 'light' ? 'dark' : 'light' 
        })),

        // --- AI Logic ---
        addChatMessage: (msg) => set((s) => ({
          chatHistory: [...s.chatHistory, msg]
        })),
        clearChatHistory: () => set({
          chatHistory: [
            { role: 'model', content: "Hi! I'm your StudentOS Assistant. How can I help you organize your assignments today?" }
          ]
        })
      }),
      {
        name: 'student-tracker-v2',
        partialize: (state) => ({ 
          tasks: state.tasks, 
          theme: state.theme, 
          stats: state.stats,
          apiKey: state.apiKey,
          chatHistory: state.chatHistory
        }),
      }
    ),
    {
      partialize: (state) => ({ tasks: state.tasks }) 
    }
  )
);
