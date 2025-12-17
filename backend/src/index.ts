import express, { Request, Response } from 'express';
import cors from 'cors';
import { categories, todos } from './data';
import { createCategory, createTodo, parseBoolean } from './utils';
import { Category, Todo } from './types';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());


app.get('/categories', (_req: Request, res: Response) => {
  const sorted = categories.slice().sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  res.json(sorted);
});


app.post('/categories', (req: Request, res: Response) => {
  const { name } = req.body;
  if (!name || typeof name !== 'string') {
    return res.status(400).json({ error: 'Name is required and must be a string' });
  }
  const category = createCategory(name.trim());
  categories.push(category);
  res.status(201).json(category);
});


app.put('/categories/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const { name } = req.body;
  const category = categories.find((c) => c.id === id);
  if (!category) {
    return res.status(404).json({ error: 'Category not found' });
  }
  if (!name || typeof name !== 'string') {
    return res.status(400).json({ error: 'Name is required and must be a string' });
  }
  category.name = name.trim();
  category.updatedAt = new Date();
  res.json(category);
});


app.delete('/categories/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = categories.findIndex((c) => c.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Category not found' });
  }
  categories.splice(index, 1);
  res.status(204).send();
});


app.get('/todos', (req: Request, res: Response) => {
  const status = (req.query.status as string) || 'all';
  const sortBy = (req.query.sortBy as string) || 'createdAt';
  let filtered = todos.slice();
  if (status === 'active') {
    filtered = filtered.filter((t) => !t.completed);
  } else if (status === 'completed') {
    filtered = filtered.filter((t) => t.completed);
  }
  // Sorting
  if (sortBy === 'dueDate') {
    filtered.sort((a, b) => {
      const aTime = a.dueDate ? a.dueDate.getTime() : Infinity;
      const bTime = b.dueDate ? b.dueDate.getTime() : Infinity;
      return aTime - bTime;
    });
  } else {
    filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  res.json(filtered);
});


app.get('/todos/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const todo = todos.find((t) => t.id === id);
  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }
  res.json(todo);
});


app.post('/todos', (req: Request, res: Response) => {
  const { title, description, dueDate, categoryId } = req.body;
  if (!title || typeof title !== 'string') {
    return res.status(400).json({ error: 'Title is required and must be a string' });
  }
  if (description && typeof description !== 'string') {
    return res.status(400).json({ error: 'Description must be a string' });
  }
  if (dueDate && isNaN(Date.parse(dueDate))) {
    return res.status(400).json({ error: 'Invalid dueDate' });
  }
  if (categoryId) {
    const categoryExists = categories.some((c) => c.id === categoryId);
    if (!categoryExists) {
      return res.status(400).json({ error: 'Category does not exist' });
    }
  }
  const todo = createTodo({
    title: title.trim(),
    description: description?.trim() || '',
    dueDate: dueDate || null,
    categoryId: categoryId || null,
  });
  todos.push(todo);
  res.status(201).json(todo);
});


app.put('/todos/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const todo = todos.find((t) => t.id === id);
  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }
  const { title, description, dueDate, completed, categoryId } = req.body;
  if (title !== undefined) {
    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'Title must be a non-empty string' });
    }
    todo.title = title.trim();
  }
  if (description !== undefined) {
    if (typeof description !== 'string') {
      return res.status(400).json({ error: 'Description must be a string' });
    }
    todo.description = description.trim();
  }
  if (dueDate !== undefined) {
    if (dueDate === null || dueDate === '') {
      todo.dueDate = null;
    } else if (typeof dueDate === 'string' && !isNaN(Date.parse(dueDate))) {
      todo.dueDate = new Date(dueDate);
    } else {
      return res.status(400).json({ error: 'Invalid dueDate' });
    }
  }
  if (completed !== undefined) {
    const parsed = parseBoolean(completed);
    if (parsed === null) {
      return res.status(400).json({ error: 'Completed must be boolean' });
    }
    todo.completed = parsed;
  }
  if (categoryId !== undefined) {
    if (categoryId === null || categoryId === '') {
      todo.categoryId = null;
    } else {
      const categoryExists = categories.some((c) => c.id === categoryId);
      if (!categoryExists) {
        return res.status(400).json({ error: 'Category does not exist' });
      }
      todo.categoryId = categoryId;
    }
  }
  todo.updatedAt = new Date();
  res.json(todo);
});


app.delete('/todos/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = todos.findIndex((t) => t.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Todo not found' });
  }
  todos.splice(index, 1);
  res.status(204).send();
});

app.get('/', (_req, res) => {
  res.send('Todo API is running');
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});