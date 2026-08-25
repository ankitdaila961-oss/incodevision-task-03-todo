const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "todo_app",
  port: 3306,
});

db.connect((err) => {
  if (err) {
    console.error("MySQL connection failed:", err.message);
    return;
  }

  console.log("MySQL connected successfully!");
});

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "Task API is running successfully",
  });
});
// Get all tasks
app.get("/api/tasks", (req, res) => {
  const sql = "SELECT * FROM tasks ORDER BY created_at DESC";

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Failed to fetch tasks",
        error: err.message,
      });
    }

    res.json(results);
  });
});

// Add a new task
app.post("/api/tasks", (req, res) => {
  const { title } = req.body;

  if (!title || title.trim() === "") {
    return res.status(400).json({
      message: "Task title is required",
    });
  }

  const sql = "INSERT INTO tasks (title) VALUES (?)";

  db.query(sql, [title.trim()], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Failed to add task",
        error: err.message,
      });
    }

    res.status(201).json({
      id: result.insertId,
      title: title.trim(),
      completed: false,
    });
  });
});

// Update a task
app.put("/api/tasks/:id", (req, res) => {
  const { id } = req.params;
  const { title, completed } = req.body;

  const sql = `
    UPDATE tasks
    SET title = COALESCE(?, title),
        completed = COALESCE(?, completed)
    WHERE id = ?
  `;

  db.query(
    sql,
    [title ?? null, completed ?? null, id],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: "Failed to update task",
          error: err.message,
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Task not found",
        });
      }

      res.json({
        message: "Task updated successfully",
      });
    }
  );
});

// Delete a task
app.delete("/api/tasks/:id", (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM tasks WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Failed to delete task",
        error: err.message,
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.json({
      message: "Task deleted successfully",
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});