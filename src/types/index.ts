export type Priority = 'Low' | 'Medium' | 'High';
export type Category = 'Assignment' | 'Study' | 'Chore';
export type SortOption = 'None' | 'Priority' | 'Deadline';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  category: Category;
  subject?: string;
  dueDate?: number; // timestamp
  columnId: string;
  progress: number; // 0-100
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface UserStats {
  streak: number;
  points: number;
  lastCompletedDate: string; // YYYY-MM-DD
  tasksCompletedToday: number;
  completedHistory: Record<string, number>;
}

export interface ColumnType {
  id: string;
  title: string;
}
