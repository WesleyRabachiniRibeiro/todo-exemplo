import { Container } from './components/Container/Container';
import { TodoForm, TodoList, useTodos } from './features/todo';
import styles from './App.module.css';

export default function App() {
  const { todos, addTodo, deleteTodo, updateTodo, toggleTodo } = useTodos();

  return (
    <Container>
      <h1 className={styles.title}>To Do List</h1>
      <div className={styles.content}>
        <TodoForm onAdd={addTodo} />
        <TodoList
          todos={todos}
          onDelete={deleteTodo}
          onUpdate={updateTodo}
          onToggle={toggleTodo}
        />
      </div>
    </Container>
  );
}
