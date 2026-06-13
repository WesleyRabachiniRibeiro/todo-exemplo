import { useState } from 'react';

let nextId = 1;

export function useTodos() {
  const [todos, setTodos] = useState([]);

  function addTodo(text) {
    if (!text.trim()) return;
    setTodos(prev => [...prev, { id: nextId++, text, done: false }]);
  }

  function deleteTodo(id) {
    setTodos(prev => prev.filter(t => t.id !== id));
  }

  function updateTodo(id, text) {
    if (!text.trim()) return;
    setTodos(prev => prev.map(t => (t.id === id ? { ...t, text } : t)));
  }

  function toggleTodo(id) {
    setTodos(prev => prev.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  return { todos, addTodo, deleteTodo, updateTodo, toggleTodo };
}
