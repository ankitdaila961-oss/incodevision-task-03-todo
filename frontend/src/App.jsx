import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get all tasks
  const fetchTasks = async () => {
    try {
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch tasks");
      }

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      console.error(err);
      setError("Unable to load tasks. Check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Add task
  const addTask = async (event) => {
    event.preventDefault();

    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      return;
    }

    try {
      setError("");

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: trimmedTitle,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add task");
      }

      setTitle("");
      await fetchTasks();
    } catch (err) {
      console.error(err);
      setError("Unable to add task.");
    }
  };

  // Complete / uncomplete task
  const toggleTask = async (task) => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/${task.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          completed: !Boolean(task.completed),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update task");
      }

      await fetchTasks();
    } catch (err) {
      console.error(err);
      setError("Unable to update task.");
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete task");
      }

      await fetchTasks();
    } catch (err) {
      console.error(err);
      setError("Unable to delete task.");
    }
  };

  // Start editing
  const startEdit = (task) => {
    setEditingId(task.id);
    setEditingTitle(task.title);
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setEditingTitle("");
  };

  // Save edited task
  const saveEdit = async (id) => {
    const trimmedTitle = editingTitle.trim();

    if (!trimmedTitle) {
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: trimmedTitle,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to edit task");
      }

      cancelEdit();
      await fetchTasks();
    } catch (err) {
      console.error(err);
      setError("Unable to edit task.");
    }
  };

  // Filter tasks
  const filteredTasks = useMemo(() => {
    if (filter === "active") {
      return tasks.filter((task) => !Boolean(task.completed));
    }

    if (filter === "completed") {
      return tasks.filter((task) => Boolean(task.completed));
    }

    return tasks;
  }, [tasks, filter]);

  const activeCount = tasks.filter(
    (task) => !Boolean(task.completed)
  ).length;

  const completedCount = tasks.filter(
    (task) => Boolean(task.completed)
  ).length;

  return (
    <main className="app">
      <section className="todo-card">
        <div className="header">
          <p className="eyebrow">INCODEVISION • TASK 03</p>

          <h1>My Todo App</h1>

          <p className="subtitle">
            Organize your tasks and stay productive.
          </p>
        </div>

        {/* Add task */}
        <form className="task-form" onSubmit={addTask}>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What needs to be done?"
            maxLength={255}
          />

          <button type="submit">Add Task</button>
        </form>

        {/* Error */}
        {error && <div className="error">{error}</div>}

        {/* Statistics */}
        <div className="stats">
          <span>{tasks.length} Total</span>
          <span>{activeCount} Active</span>
          <span>{completedCount} Completed</span>
        </div>

        {/* Filters */}
        <div className="filters">
          <button
            type="button"
            className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}
          >
            All
          </button>

          <button
            type="button"
            className={filter === "active" ? "active" : ""}
            onClick={() => setFilter("active")}
          >
            Active
          </button>

          <button
            type="button"
            className={filter === "completed" ? "active" : ""}
            onClick={() => setFilter("completed")}
          >
            Completed
          </button>
        </div>

        {/* Task list */}
        <div className="task-list">
          {loading ? (
            <p className="message">Loading tasks...</p>
          ) : filteredTasks.length === 0 ? (
            <p className="message">
              {filter === "all"
                ? "No tasks yet. Add your first task!"
                : `No ${filter} tasks found.`}
            </p>
          ) : (
            filteredTasks.map((task) => (
              <article className="task-item" key={task.id}>
                {editingId === task.id ? (
                  <div className="edit-area">
                    <input
                      value={editingTitle}
                      onChange={(event) =>
                        setEditingTitle(event.target.value)
                      }
                      autoFocus
                    />

                    <div className="task-actions">
                      <button
                        type="button"
                        className="save"
                        onClick={() => saveEdit(task.id)}
                      >
                        Save
                      </button>

                      <button
                        type="button"
                        className="cancel"
                        onClick={cancelEdit}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <label className="task-main">
                      <input
                        type="checkbox"
                        checked={Boolean(task.completed)}
                        onChange={() => toggleTask(task)}
                      />

                      <span
                        className={
                          task.completed
                            ? "task-title completed"
                            : "task-title"
                        }
                      >
                        {task.title}
                      </span>
                    </label>

                    <div className="task-actions">
                      <button
                        type="button"
                        className="edit"
                        onClick={() => startEdit(task)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete"
                        onClick={() => deleteTask(task.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}

export default App;