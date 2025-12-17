export interface Category {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Todo {
  id: string;
  title: string;
  description: string;
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
  completed: boolean;
  categoryId: string | null;
}