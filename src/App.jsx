import { useState, useEffect } from 'react';
import './App.css';

// COMPONENTE 1: Formulário de entrada com design aprimorado
function TodoInput({ onAdd }) {
  const [text, setText] = useState('');
  const [color, setColor] = useState('#aa3bff');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAdd(text, color);
    setText('');
  };

  return (
    <form onSubmit={handleSubmit} className="todo-form">
      <input 
        type="text" 
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="O que precisa ser feito?"
        className="todo-input"
        autoFocus
      />
      <div className="color-picker-wrapper" title="Escolha a cor da tarefa">
        <input 
          type="color" 
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="todo-color"
        />
      </div>
      <button type="submit" className="counter">Adicionar</button>
    </form>
  );
}

// COMPONENTE 2: Item da lista com Checkbox
function TodoItem({ todo, onDelete, onToggle }) {
  return (
    <div className={`todo-item ${todo.completed ? 'completed' : ''}`} style={{ borderLeftColor: todo.color }}>
      <label className="checkbox-container">
        <input 
          type="checkbox" 
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
        />
        <span className="checkmark" style={{ borderColor: todo.color }}></span>
      </label>
      
      <span className="task-text">{todo.text}</span>
      
      <button onClick={() => onDelete(todo.id)} className="delete-btn" title="Excluir tarefa">
        Excluir
      </button>
    </div>
  );
}

// COMPONENTE PRINCIPAL: Junta tudo com Filtros e LocalStorage
export default function App() {
  // Carrega as tarefas salvas no navegador ou inicia vazio
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem('minhas-tarefas');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [filter, setFilter] = useState('all'); // all | active | completed

  // Salva no navegador sempre que a lista for alterada
  useEffect(() => {
    localStorage.setItem('minhas-tarefas', JSON.stringify(todos));
  }, [todos]);

  const addTodo = (text, color) => {
    // Adiciona sempre no topo da lista
    setTodos([{ id: crypto.randomUUID(), text, color, completed: false }, ...todos]);
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const toggleTodo = (id) => {
    setTodos(todos.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const clearCompleted = () => {
    setTodos(todos.filter(t => !t.completed));
  };

  // Aplica os filtros
  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const activeCount = todos.filter(t => !t.completed).length;

  return (
    <main id="center">
      <div className="app-container">
        <h1>Minhas Tarefas</h1>
        
        <TodoInput onAdd={addTodo} />
        
        {/* Só mostra os filtros se tiver alguma tarefa criada */}
        {todos.length > 0 && (
          <div className="filters">
            <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>Todas</button>
            <button className={filter === 'active' ? 'active' : ''} onClick={() => setFilter('active')}>Pendentes</button>
            <button className={filter === 'completed' ? 'active' : ''} onClick={() => setFilter('completed')}>Concluídas</button>
          </div>
        )}
        
        <div className="todo-list">
          {filteredTodos.length === 0 ? (
            <div className="empty-state">
              <p>Nenhuma tarefa por aqui. Tudo limpo! ✨</p>
            </div>
          ) : (
            filteredTodos.map(todo => (
              <TodoItem 
                key={todo.id} 
                todo={todo} 
                onDelete={deleteTodo} 
                onToggle={toggleTodo} 
              />
            ))
          )}
        </div>

        {/* Rodapé com contagem e limpeza */}
        {todos.length > 0 && (
          <div className="footer-stats">
            <span>{activeCount} {activeCount === 1 ? 'tarefa pendente' : 'tarefas pendentes'}</span>
            {todos.some(t => t.completed) && (
              <button className="clear-btn" onClick={clearCompleted}>Limpar concluídas</button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}