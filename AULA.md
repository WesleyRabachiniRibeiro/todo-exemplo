# Todo List — Passo a Passo

## Tecnologias
- React + Vite
- CSS Modules
- Arquitetura Feature First

---

## 1. Criar o projeto

> **O que é o Vite?** Ferramenta que cria e roda projetos React de forma rápida. O `--template react` já configura tudo com JSX pronto para usar.

```bash
npm create vite@latest . -- --template react
npm install
npm run dev
```

| Comando | O que faz |
|---|---|
| `npm create vite@latest .` | Cria o projeto na pasta atual |
| `npm install` | Baixa as dependências do projeto |
| `npm run dev` | Sobe o servidor local em `http://localhost:5173` |

Apagar os arquivos que não vamos usar:
- `src/App.css`
- `src/assets/`

---

## 2. Estrutura de pastas

> **O que é Feature First?** É uma forma de organizar o projeto por **funcionalidade** (ex: `todo`), não por tipo de arquivo (ex: uma pasta só de `components`, outra só de `hooks`). Fica mais fácil de escalar — tudo que pertence ao Todo vive junto.

```
src/
├── components/          → componentes genéricos, reutilizáveis em qualquer feature
│   └── Container/
├── features/            → cada funcionalidade da aplicação fica aqui
│   └── todo/
│       ├── components/  → componentes exclusivos do Todo
│       ├── hooks/       → lógica de estado do Todo
│       └── index.js     → porta de entrada da feature
├── App.jsx              → raiz da aplicação
└── index.css            → estilos globais e variáveis CSS
```

---

## 3. Variáveis CSS globais

> **O que são variáveis CSS?** Valores definidos uma vez no `:root` e reutilizados em qualquer arquivo com `var(--nome)`. Mudar a cor em um lugar reflete em toda a aplicação.

`src/index.css`
```css
:root {
  --color-pink: #F0073D;
  --color-black: #2f2f2f;
  --color-white: #ffffff;
}

*, *::before, *::after {
  box-sizing: border-box; /* garante que padding não quebra o layout */
}

body {
  margin: 0;
  font-family: system-ui, 'Segoe UI', Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
}

#root {
  width: 100%;
}
```

---

## 4. Componente Container

> **O que é um componente?** É uma função que retorna JSX (HTML dentro do JavaScript). Componentes recebem **props** para se comunicar com quem os usa.
>
> **O que é a prop `children`?** É uma prop especial do React que representa tudo que for colocado **dentro** do componente na hora de usar. Ex: `<Container><h1>Olá</h1></Container>` — o `<h1>` é o `children`.
>
> **O que é CSS Module?** Cada arquivo `.module.css` tem seus estilos isolados — a classe `.container` aqui não conflita com `.container` de outro arquivo.

`src/components/Container/Container.jsx`
```jsx
import styles from './Container.module.css';

export function Container({ children }) {
  //                        ^^^^^^^^ prop especial: tudo que estiver dentro do <Container>
  return <div className={styles.container}>{children}</div>;
}
```

`src/components/Container/Container.module.css`
```css
.container {
  min-height: 100vh;          /* ocupa a tela toda */
  background: var(--color-white);
  display: flex;
  flex-direction: column;     /* empilha os filhos verticalmente */
  align-items: center;        /* centraliza horizontalmente */
  padding: 48px 16px;
}
```

---

## 5. Hook useTodos

> **O que é um Hook?** É uma função do React que começa com `use`. Serve para guardar e manipular **estado** (dados que mudam com o tempo).
>
> **O que é `useState`?** Cria uma variável reativa — quando ela muda, o React re-renderiza o componente automaticamente. Retorna `[valor, funçãoParaMudar]`.
>
> **O que é um Custom Hook?** Um hook criado por nós para encapsular uma lógica específica. `useTodos` guarda a lista e expõe as funções de criar, deletar, atualizar e marcar como feito.

`src/features/todo/hooks/useTodos.js`
```js
import { useState } from 'react';

let nextId = 1; // contador simples de ID fora do componente

export function useTodos() {
  const [todos, setTodos] = useState([]); // estado: lista começa vazia

  function addTodo(text) {
    if (!text.trim()) return; // ignora texto vazio ou só espaços
    setTodos(prev => [...prev, { id: nextId++, text, done: false }]);
    //               ^^^^^^^^ spread: copia os itens anteriores e adiciona o novo
  }

  function deleteTodo(id) {
    setTodos(prev => prev.filter(t => t.id !== id));
    //                    ^^^^^^ retorna todos exceto o que tem esse id
  }

  function updateTodo(id, text) {
    if (!text.trim()) return;
    setTodos(prev => prev.map(t => (t.id === id ? { ...t, text } : t)));
    //                    ^^^ percorre todos; quando acha o id, troca o texto
  }

  function toggleTodo(id) {
    setTodos(prev => prev.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
    //                                                          ^^^^^^^^^^ inverte true/false
  }

  return { todos, addTodo, deleteTodo, updateTodo, toggleTodo };
  // retorna o estado e as funções para o componente usar
}
```

---

## 6. Componente TodoForm

> **O que é `onAdd`?** É uma prop que recebe uma **função**. O formulário não sabe o que acontece com o texto — ele só avisa que o usuário submeteu. Quem decide o que fazer é quem passa a prop (o `App`). Isso é chamado de **inversão de controle**.
>
> **O que é `e.preventDefault()`?** Impede o comportamento padrão do `<form>`, que seria recarregar a página ao submeter.

`src/features/todo/components/TodoForm.jsx`
```jsx
import { useState } from 'react';
import styles from './TodoForm.module.css';

export function TodoForm({ onAdd }) {
  //                       ^^^^^ prop: função recebida de quem usa esse componente
  const [text, setText] = useState(''); // estado local do input

  function handleSubmit(e) {
    e.preventDefault();  // evita reload da página
    onAdd(text);         // avisa o pai com o texto digitado
    setText('');         // limpa o input
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <input
        className={styles.input}
        value={text}                          // controlled input: valor vem do estado
        onChange={e => setText(e.target.value)} // atualiza o estado a cada tecla
        placeholder="Add a new task..."
      />
      <button className={styles.button} type="submit">
        Add
      </button>
    </form>
  );
}
```

`src/features/todo/components/TodoForm.module.css`
```css
.form {
  display: flex;
  gap: 8px;
}

.input {
  flex: 1; /* ocupa todo o espaço disponível */
  padding: 10px 14px;
  border: 2px solid #d1d5db;
  border-radius: 8px;
  font-size: 15px;
  outline: none;
  transition: border-color 0.2s;
}

.input:focus {
  border-color: var(--color-pink);
}

.button {
  padding: 10px 20px;
  background: var(--color-pink);
  color: var(--color-white);
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.button:hover {
  background: #c9002f;
}
```

---

## 7. Componente TodoItem

> **O que é renderização condicional?** Mostrar elementos diferentes dependendo de uma condição. Aqui usamos o operador ternário `condição ? a : b` para alternar entre o input de edição e o texto normal.
>
> **Props recebidas:**
> - `todo` — objeto com `{ id, text, done }`
> - `onDelete(id)` — função para deletar
> - `onUpdate(id, text)` — função para salvar edição
> - `onToggle(id)` — função para marcar como feito

`src/features/todo/components/TodoItem.jsx`
```jsx
import { useState } from 'react';
import styles from './TodoItem.module.css';

export function TodoItem({ todo, onDelete, onUpdate, onToggle }) {
  const [editing, setEditing] = useState(false); // controla se está editando
  const [draft, setDraft] = useState(todo.text); // cópia do texto para editar sem alterar o original

  function handleSave() {
    onUpdate(todo.id, draft); // avisa o pai para salvar
    setEditing(false);        // sai do modo edição
  }

  return (
    <li className={styles.item}>
      {/* Checkbox para marcar como feito */}
      <input
        className={styles.checkbox}
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo.id)}
      />

      {/* Renderização condicional: edição ou exibição */}
      {editing ? (
        <input
          className={styles.editInput}
          value={draft}
          autoFocus                              // foca automaticamente ao entrar em edição
          onChange={e => setDraft(e.target.value)}
        />
      ) : (
        <span className={`${styles.text} ${todo.done ? styles.textDone : ''}`}>
          {/* duas classes ao mesmo tempo: texto + riscado se done === true */}
          {todo.text}
        </span>
      )}

      <div className={styles.actions}>
        {/* Botão muda entre Edit e Save conforme o estado */}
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
```

`src/features/todo/components/TodoItem.module.css`
```css
.item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  background: var(--color-white);
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.checkbox {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: var(--color-pink); /* cor do checkbox nativo */
  flex-shrink: 0;                  /* não encolhe quando o texto é longo */
}

.text {
  flex: 1;
  font-size: 15px;
  color: var(--color-black);
}

.textDone {
  text-decoration: line-through;
  color: #9ca3af;
}

.editInput {
  flex: 1;
  padding: 6px 10px;
  border: 2px solid var(--color-pink);
  border-radius: 6px;
  font-size: 15px;
  outline: none;
  color: var(--color-black);
}

.actions {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.btnEdit,
.btnSave,
.btnDelete {
  padding: 5px 12px;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.btnEdit {
  background: var(--color-black);
  color: var(--color-white);
}

.btnEdit:hover {
  background: #111111;
}

.btnSave {
  background: var(--color-pink);
  color: var(--color-white);
}

.btnSave:hover {
  background: #c9002f;
}

.btnDelete {
  background: var(--color-white);
  color: var(--color-pink);
  border: 1.5px solid var(--color-pink);
}

.btnDelete:hover {
  background: var(--color-pink);
  color: var(--color-white);
}
```

---

## 8. Componente TodoList

> **O que é `.map()`?** Percorre um array e retorna um novo array — aqui transforma cada objeto `todo` em um componente `<TodoItem>`.
>
> **Por que o `key`?** O React usa o `key` para identificar cada item da lista e atualizar só o que mudou. Deve ser único e estável (usamos o `id`).
>
> **Renderização condicional de lista vazia:** se não há tarefas, mostra uma mensagem em vez de uma lista vazia.

`src/features/todo/components/TodoList.jsx`
```jsx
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
          key={todo.id}       // obrigatório em listas — identifica cada item
          todo={todo}         // passa o objeto inteiro como prop
          onDelete={onDelete} // repassa as funções do hook para o item
          onUpdate={onUpdate}
          onToggle={onToggle}
        />
      ))}
    </ul>
  );
}
```

`src/features/todo/components/TodoList.module.css`
```css
.list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px; /* espaçamento entre os cards */
}

.empty {
  text-align: center;
  color: #9ca3af;
  font-size: 15px;
  padding: 32px 0;
}
```

---

## 9. Index da feature

> **Por que existe esse arquivo?** Centraliza os exports da feature. Em vez de importar de 3 caminhos diferentes, quem usa o Todo importa tudo de um lugar só. Se um arquivo mudar de lugar internamente, só esse `index.js` precisa ser atualizado.

`src/features/todo/index.js`
```js
export { TodoForm } from './components/TodoForm';
export { TodoList } from './components/TodoList';
export { useTodos } from './hooks/useTodos';
```

Sem o index, o `App.jsx` seria assim:
```js
// sem index.js — verboso e frágil
import { TodoForm }  from './features/todo/components/TodoForm';
import { TodoList }  from './features/todo/components/TodoList';
import { useTodos }  from './features/todo/hooks/useTodos';
```

Com o index:
```js
// com index.js — limpo
import { TodoForm, TodoList, useTodos } from './features/todo';
```

---

## 10. App.jsx

> **O que o App faz?** É o componente raiz — instancia o hook, recebe o estado e as funções, e distribui para os componentes filhos via props. O estado vive aqui, os componentes só exibem e avisam.
>
> **Fluxo de dados:**
> ```
> useTodos()  →  App  →  TodoForm  (onAdd)
>                     →  TodoList  →  TodoItem  (onDelete, onUpdate, onToggle)
> ```

`src/App.jsx`
```jsx
import { Container } from './components/Container/Container';
import { TodoForm, TodoList, useTodos } from './features/todo';
import styles from './App.module.css';

export default function App() {
  const { todos, addTodo, deleteTodo, updateTodo, toggleTodo } = useTodos();
  //      ^^^^^ estado        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ funções

  return (
    <Container>
      <h1 className={styles.title}>To Do List</h1>
      <div className={styles.content}>
        <TodoForm onAdd={addTodo} />
        {/* passa addTodo como prop onAdd — o Form não sabe o que é addTodo */}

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
```

`src/App.module.css`
```css
.title {
  font-size: 28px;
  font-weight: 700;
  color: var(--color-pink);
  text-align: center;
  margin: 0 0 32px;
  width: 100%;
  max-width: 540px;
}

.content {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 540px;
  gap: 12px;
}
```

---

## 11. Rodar o projeto

```bash
npm run dev
```

Acesse `http://localhost:5173`

---

## Conceitos abordados

| Conceito | Onde aparece |
|---|---|
| `useState` | `useTodos`, `TodoForm`, `TodoItem` |
| Custom Hook | `useTodos` |
| Props | Todos os componentes |
| Props de função (callback) | `onAdd`, `onDelete`, `onUpdate`, `onToggle` |
| `children` | `Container` |
| Renderização condicional | `TodoItem` (edit/save), `TodoList` (lista vazia) |
| `.map()` em lista | `TodoList` |
| `key` em lista | `TodoList` |
| Controlled input | `TodoForm`, `TodoItem` |
| CSS Modules | Todos os componentes |
| Variáveis CSS | `index.css` → todos os módulos |
| Feature First | Estrutura de pastas |
