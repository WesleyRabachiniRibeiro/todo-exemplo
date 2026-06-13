import { TodoItem } from './TodoItem';
import styles from './TodoList.module.css';

export function TodoList({ todos, onDelete, onUpdate, onToggle }) {
  if (todos.length === 0) {
    return <p className={styles.empty}>No tasks yet. Add one above!</p>;
  }

  return (
    <ul className={styles.list}>
      {todos.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onDelete={onDelete}
          onUpdate={onUpdate}
          onToggle={onToggle}
        />
      ))}
    </ul>
  );
}
