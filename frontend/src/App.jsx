import { useState, useEffect } from 'react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import './index.css';

const API_URL = 'http://localhost:5002/api/tasks';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [showForm, setShowForm] = useState(true);

  // Fetch all tasks
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch tasks');
      const data = await response.json();
      setTasks(data);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Create new task
  const handleCreateTask = async (taskData) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      });
      if (!response.ok) throw new Error('Failed to create task');
      const newTask = await response.json();
      setTasks(prev => [newTask, ...prev]);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error creating task:', err);
    }
  };

  // Update task
  const handleUpdateTask = async (taskData) => {
    try {
      const response = await fetch(`${API_URL}/${editingTask._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      });
      if (!response.ok) throw new Error('Failed to update task');
      const updatedTask = await response.json();
      setTasks(prev => prev.map(task =>
        task._id === updatedTask._id ? updatedTask : task
      ));
      setEditingTask(null);
      setShowForm(true);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error updating task:', err);
    }
  };

  // Delete task
  const handleDeleteTask = async (taskId) => {
    try {
      const response = await fetch(`${API_URL}/${taskId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete task');
      setTasks(prev => prev.filter(task => task._id !== taskId));
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error deleting task:', err);
    }
  };

  // Quick status change
  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const response = await fetch(`${API_URL}/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (!response.ok) throw new Error('Failed to update status');
      const updatedTask = await response.json();
      setTasks(prev => prev.map(task =>
        task._id === updatedTask._id ? updatedTask : task
      ));
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error updating status:', err);
    }
  };

  // Edit task
  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setEditingTask(null);
    setShowForm(true);
  };

  return (
    <div className="container">
      <header style={{ textAlign: 'center', marginBottom: '3rem', marginTop: '2rem' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>📋 Task Manager</h1>
        <p className="text-muted">
          Organize your work with style • Built with DevOps best practices
        </p>
      </header>

      {error && (
        <div
          className="card"
          style={{
            marginBottom: '2rem',
            background: 'rgba(239, 68, 68, 0.1)',
            borderColor: 'var(--priority-high)'
          }}
        >
          <p style={{ color: 'var(--priority-high)' }}>⚠️ {error}</p>
        </div>
      )}

      {showForm && (
        <TaskForm
          onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
          initialTask={editingTask}
          onCancel={editingTask ? handleCancelEdit : null}
        />
      )}

      {!showForm && (
        <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
          <button
            onClick={() => setShowForm(true)}
            className="btn btn-primary"
          >
            ➕ Create New Task
          </button>
        </div>
      )}

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
          <p className="text-muted">Loading tasks...</p>
        </div>
      ) : (
        <TaskList
          tasks={tasks}
          onEdit={handleEditTask}
          onDelete={handleDeleteTask}
          onStatusChange={handleStatusChange}
        />
      )}

      <footer style={{ textAlign: 'center', marginTop: '4rem', paddingBottom: '2rem' }}>
        <p className="text-muted text-small">
          Built with React + Vite + Express + MongoDB
        </p>
        <p className="text-muted text-small">
          Demonstrating Git workflows and DevOps practices
        </p>
      </footer>
    </div>
  );
}

export default App;
