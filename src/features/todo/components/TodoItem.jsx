import { useState } from 'react';
import styles from './TodoItem.module.css';

export function TodoItem({ todo, onDelete, onUpdate, onToggle }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.text);

  function handleSave() {
    onUpdate(todo.id, draft);
    setEditing(false);
  }

  return (
    <li className={styles.item}>
      <input
        className={styles.checkbox}
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo.id)}
      />

      {editing ? (
        <input
          className={styles.editInput}
          value={draft}
          autoFocus
          onChange={e => setDraft(e.target.value)}
        />
      ) : (
        <span className={`${styles.text} ${todo.done ? styles.textDone : ''}`}>
          {todo.text}
        </span>
      )}

      <div className={styles.actions}>
        {editing ? (
          <button className={styles.btnSave} onClick={handleSave}>
            Save
          </button>
        ) : (
          <button className={styles.btnEdit} onClick={() => setEditing(true)}>
            Edit
          </button>
        )}
        <button className={styles.btnDelete} onClick={() => onDelete(todo.id)}>
          Delete
        </button>
      </div>
    </li>
  );
}
