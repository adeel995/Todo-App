import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from './store';
import {
  fetchTodos,
  createTodo as createTodoAction,
  updateTodo as updateTodoAction,
  deleteTodo as deleteTodoAction,
} from './slices/todosSlice';
import {
  fetchCategories,
  createCategory as createCategoryAction,
  updateCategory as updateCategoryAction,
  deleteCategory as deleteCategoryAction,
} from './slices/categoriesSlice';
import { Todo, Category } from './types';


const App: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const todosState = useSelector((state: RootState) => state.todos);
  const categoriesState = useSelector((state: RootState) => state.categories);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [sortBy, setSortBy] = useState<'createdAt' | 'dueDate'>('createdAt');
  const [newCatName, setNewCatName] = useState('');
  const [newTodo, setNewTodo] = useState({
    title: '',
    description: '',
    dueDate: '',
    categoryId: '',
  });

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchTodos({ status: statusFilter, sortBy }));
  }, [dispatch, statusFilter, sortBy]);

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    dispatch(createCategoryAction({ name: newCatName.trim() }));
    setNewCatName('');
  };

  const handleDeleteCategory = (id: string) => {
    if (confirm('Delete this category?')) {
      dispatch(deleteCategoryAction(id));
    }
  };

  const handleRenameCategory = (cat: Category) => {
    const name = prompt('Enter new category name', cat.name);
    if (name && name.trim()) {
      dispatch(updateCategoryAction({ id: cat.id, name: name.trim() }));
    }
  };

  const handleCreateTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.title.trim()) return;
    dispatch(
      createTodoAction({
        title: newTodo.title.trim(),
        description: newTodo.description.trim(),
        dueDate: newTodo.dueDate || null,
        categoryId: newTodo.categoryId || null,
      })
    );
    setNewTodo({ title: '', description: '', dueDate: '', categoryId: '' });
  };

  const handleToggleCompleted = (todo: Todo) => {
    dispatch(
      updateTodoAction({ id: todo.id, updates: { completed: !todo.completed } })
    );
  };

  const handleDeleteTodo = (id: string) => {
    if (confirm('Delete this todo?')) {
      dispatch(deleteTodoAction(id));
    }
  };

  const handleEditTodo = (todo: Todo) => {
    const title = prompt('Edit title', todo.title) || todo.title;
    const description = prompt('Edit description', todo.description) || todo.description;
    const dueInput = prompt(
      'Edit due date (YYYY-MM-DD) or leave blank to clear',
      todo.dueDate ? todo.dueDate.substring(0, 10) : ''
    );
    const dueDate = dueInput === '' ? null : dueInput;
    dispatch(
      updateTodoAction({
        id: todo.id,
        updates: { title, description, dueDate },
      })
    );
  };

  return (
    <div style= {{ margin: '0 auto', maxWidth: 800, padding: 16, fontFamily: 'Arial, sans-serif' }
}>
  <h1>Todo App </h1>
    < section style = {{ marginBottom: 32 }}>
      <h2>Categories </h2>
      < form onSubmit = { handleCreateCategory } style = {{ marginBottom: 8 }}>
        <input
            type="text"
placeholder = "New category name"
value = { newCatName }
onChange = {(e) => setNewCatName(e.target.value)}
          />
  < button type = "submit" > Add Category </button>
    </form>
{ categoriesState.status === 'loading' && <p>Loading categories…</p> }
{ categoriesState.error && <p style={ { color: 'red' } }> { categoriesState.error } </p> }
<ul>
  {
    categoriesState.items.map((cat) => (
      <li key= { cat.id } style = {{ marginBottom: 4 }} >
  { cat.name }
  < button
onClick = {() => handleRenameCategory(cat)}
style = {{ marginLeft: 8 }}
              >
  Rename
  </button>
  < button
onClick = {() => handleDeleteCategory(cat.id)}
style = {{ marginLeft: 4 }}
              >
  Delete
  </button>
  </li>
          ))}
</ul>
  </section>
{/* Todo Creation Form */ }
<section style={ { marginBottom: 32 } }>
  <h2>Create Todo </h2>
    < form onSubmit = { handleCreateTodo } style = {{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <input
            type="text"
placeholder = "Title"
value = { newTodo.title }
onChange = {(e) => setNewTodo({ ...newTodo, title: e.target.value })}
required
  />
  <textarea
            placeholder="Description"
value = { newTodo.description }
onChange = {(e) => setNewTodo({ ...newTodo, description: e.target.value })}
          />
  < input
type = "date"
value = { newTodo.dueDate }
onChange = {(e) => setNewTodo({ ...newTodo, dueDate: e.target.value })}
          />
  < select
value = { newTodo.categoryId }
onChange = {(e) => setNewTodo({ ...newTodo, categoryId: e.target.value })}
          >
  <option value="" > No category </option>
{
  categoriesState.items.map((cat) => (
    <option key= { cat.id } value = { cat.id } >
    { cat.name }
    </option>
  ))
}
</select>
  < button type = "submit" > Add Todo </button>
    </form>
    </section>
{/* Filters */ }
<section style={ { marginBottom: 16 } }>
  <h2>Filters </h2>
  <label>
Status: { ' ' }
<select
            value={ statusFilter }
onChange = {(e) => setStatusFilter(e.target.value as any)}
          >
  <option value="all" > All </option>
    < option value = "active" > Active </option>
      < option value = "completed" > Completed </option>
        </select>
        </label>
        < label style = {{ marginLeft: 16 }}>
          Sort by: { ' ' }
<select
            value={ sortBy }
onChange = {(e) => setSortBy(e.target.value as any)}
          >
  <option value="createdAt" > Creation Date </option>
    < option value = "dueDate" > Due Date </option>
      </select>
      </label>
      </section>
{/* Todo List */ }
<section>
  <h2>Todos </h2>
{ todosState.status === 'loading' && <p>Loading todos…</p> }
{ todosState.error && <p style={ { color: 'red' } }> { todosState.error } </p> }
<ul style={ { listStyle: 'none', padding: 0 } }>
  {
    todosState.items.map((todo) => {
      const category = categoriesState.items.find((c) => c.id === todo.categoryId);
      return (
        <li
                key= { todo.id }
      style = {{
        border: '1px solid #ccc',
          borderRadius: 4,
            padding: 8,
              marginBottom: 8,
                display: 'flex',
                  justifyContent: 'space-between',
                    alignItems: 'center',
                }
    }
              >
      <div>
      <input
                    type="checkbox"
                    checked = { todo.completed }
                    onChange = {() => handleToggleCompleted(todo)}
  />
  <strong style={ { textDecoration: todo.completed ? 'line-through' : 'none', marginLeft: 8 } }>
    { todo.title }
    </strong>
{
  todo.description && (
    <p style={ { margin: '4px 0' } }> { todo.description } </p>
                  )
}
{
  todo.dueDate && (
    <small>Due: { new Date(todo.dueDate).toLocaleDateString() } </small>
                  )
}
{
  category && (
    <small style={ { display: 'block' } }> Category: { category.name } </small>
                  )
}
</div>
  < div >
  <button onClick={ () => handleEditTodo(todo) } style = {{ marginRight: 4 }}>
    Edit
    </button>
    < button onClick = {() => handleDeleteTodo(todo.id)}> Delete </button>
      </div>
      </li>
            );
          })}
</ul>
  </section>
  </div>
  );
};

export default App;