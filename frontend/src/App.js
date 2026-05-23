import React, { useState, useEffect } from 'react';
import "./App.css";

const API_URL = "https://robertjoshko.pythonanywhere.com/api";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  useEffect(() => {
    fetchTasks();
  }, []);

  // GET TASKS
  const fetchTasks = async () => {
    try {
      const response = await fetch(`${API_URL}/tasks/`);
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  // ADD TASK
  const handleAddTask = async (e) => {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      const response = await fetch(`${API_URL}/tasks/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title,
          is_completed: false,
        }),
      });

      if (response.ok) {
        const newTask = await response.json();
        setTasks([newTask, ...tasks]);
        setTitle("");
      }
    } catch (error) {
      console.error("Error adding task:", error);
    }
  };

  // DELETE TASK
  const handleDeleteTask = async (id) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${id}/`, {
        method: "DELETE",
      });

      if (response.ok) {
        setTasks(tasks.filter((task) => task.id !== id));
      }
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  // UPDATE TASK
  const handleSaveEdit = async (id) => {
    if (!editTitle.trim()) return;

    try {
      const response = await fetch(`${API_URL}/tasks/${id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: editTitle }),
      });

      if (response.ok) {
        const updatedTask = await response.json();
        setTasks(tasks.map((task) => (task.id === id ? updatedTask : task)));
        setEditingTaskId(null);
      }
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  return (
    <div className="container">
      <h1>Task Management System</h1>

      <form className="add-form" onSubmit={handleAddTask}>
        <input
          type="text"
          placeholder="Add a new task..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="task-input"
        />
        <button type="submit" className="btn btn-primary">
          Add Task
        </button>
      </form>

      {tasks.length === 0 ? (
        <p className="empty-message">No tasks added yet...</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task.id} className="task-item">
              {editingTaskId === task.id ? (
                <div className="edit-form">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="task-input"
                  />
                  <button className="btn btn-primary" onClick={() => handleSaveEdit(task.id)}>
                    Save
                  </button>
                  <button className="btn btn-secondary" onClick={() => setEditingTaskId(null)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <span className={`task-content ${task.is_completed ? "task-completed" : ""}`}>
                    {task.title}
                  </span>

                  <div className="task-actions">
                    <button
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingTaskId(task.id);
                        setEditTitle(task.title);
                      }}
                    >
                      Edit
                    </button>

                    <button
                      className="btn btn-danger"
                      onClick={() => handleDeleteTask(task.id)}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;