import { useState } from 'react';
import styles from './TodoForm.module.css';

export function TodoForm({ onAdd }) {
  const [text, setText] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    onAdd(text);
    setText('');
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <input
        className={styles.input}
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Add a new task..."
      />
      <button className={styles.button} type="submit">
        Add
      </button>
    </form>
  );
}
