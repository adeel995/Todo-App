import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Todo } from '../types';


const API_BASE = '/api/todos';


export const fetchTodos = createAsyncThunk<Todo[], { status?: string; sortBy?: string }>(
  'todos/fetchTodos',
  async (params, { rejectWithValue }) => {
    try {
      const query = new URLSearchParams();
      if (params.status) query.append('status', params.status);
      if (params.sortBy) query.append('sortBy', params.sortBy);
      const res = await fetch(`${API_BASE}?${query.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch todos');
      const data: Todo[] = await res.json();
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const createTodo = createAsyncThunk<Todo, Omit<Todo, 'id' | 'createdAt' | 'updatedAt' | 'completed'>>('todos/createTodo',
  async (newTodo, { rejectWithValue }) => {
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTodo),
      });
      if (!res.ok) throw new Error('Failed to create todo');
      return (await res.json()) as Todo;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateTodo = createAsyncThunk<Todo, { id: string; updates: Partial<Todo> }>(
  'todos/updateTodo',
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Failed to update todo');
      return (await res.json()) as Todo;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteTodo = createAsyncThunk<string, string>(
  'todos/deleteTodo',
  async (id, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete todo');
      return id;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

interface TodosState {
  items: Todo[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: TodosState = {
  items: [],
  status: 'idle',
  error: null,
};

const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchTodos.fulfilled, (state, action: PayloadAction<Todo[]>) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(createTodo.fulfilled, (state, action: PayloadAction<Todo>) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateTodo.fulfilled, (state, action: PayloadAction<Todo>) => {
        const index = state.items.findIndex((t) => t.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(deleteTodo.fulfilled, (state, action: PayloadAction<string>) => {
        state.items = state.items.filter((t) => t.id !== action.payload);
      });
  },
});

export default todosSlice.reducer;