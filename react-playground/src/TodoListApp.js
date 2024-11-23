import React, { useState } from 'react';
import './TodoListApp.scss';

const TodoListApp = () => {
  const [newTodo, setNewTodo] = useState('');
  const [todoList, setTodoList] = useState([]);

  const addTodo = () => {
    if (newTodo.trim() !== '') {
      setTodoList([...todoList, { task: newTodo, completed: false }]);
      setNewTodo('');
    }
  };

  const markComplete = (todo) => {
    setTodoList(
      todoList.map((item) =>
        item === todo ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const deleteTodo = (todo) => {
    setTodoList(todoList.filter((item) => item !== todo));
  };

  return (
    <div className="todo-app-container">
      <h2>Fly-High Airlines</h2>
      <div className="input-group">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="Add new task"
        />
        <button onClick={addTodo} style={{ backgroundColor: 'lightblue', color: 'white' }}>
          Add item
        </button>
      </div>
      <table className="todo-table">
        <thead>
          <tr>
            <th>Task</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {todoList.map((todo, index) => (
            <tr key={index}>
              <td className={todo.completed ? 'completed' : ''}>{todo.task}</td>
              <td>
                <span onClick={() => markComplete(todo)} className="check-mark">
                  &#10003;
                </span>
                <span onClick={() => deleteTodo(todo)} className="delete-mark">
                  &#10005;
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TodoListApp;