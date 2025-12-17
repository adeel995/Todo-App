import { Request } from 'express';
import { randomUUID } from 'crypto';
import { Category, Todo } from './types';


export function createCategory(name: string): Category {
  const now = new Date();
  return {
    id: randomUUID(),
    name,
    createdAt: now,
    updatedAt: now,
  };
}


export function createTodo(params: {
  title: string;
  description: string;
  dueDate: string | null;
  categoryId: string | null;
}): Todo {
  const now = new Date();
  return {
    id: randomUUID(),
    title: params.title,
    description: params.description,
    dueDate: params.dueDate ? new Date(params.dueDate) : null,
    createdAt: now,
    updatedAt: now,
    completed: false,
    categoryId: params.categoryId,
  };
}


export function parseBoolean(value: any): boolean | null {
  if (value === undefined || value === null) return null;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const lower = value.toLowerCase();
    if (lower === 'true') return true;
    if (lower === 'false') return false;
  }
  return null;
}