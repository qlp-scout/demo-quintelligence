/**
 * Demo Task API for QLP Scout
 *
 * A simple task management API to demonstrate:
 * - Test generation for TypeScript/Node.js
 * - Security scanning
 * - API contract testing
 */

import express, { Request, Response, NextFunction } from 'express';

const app = express();
app.use(express.json());

// Types
interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  tags: string[];
  assignee?: string;
}

interface CreateTaskRequest {
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
  tags?: string[];
  assignee?: string;
}

interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: 'pending' | 'in_progress' | 'completed';
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
  tags?: string[];
  assignee?: string;
}

// In-memory storage
const tasks: Map<string, Task> = new Map();
let nextId = 1;

// Utility functions
function generateId(): string {
  return `task_${nextId++}`;
}

function validateTitle(title: string): boolean {
  return title.length >= 1 && title.length <= 200;
}

function validatePriority(priority: string): priority is 'low' | 'medium' | 'high' {
  return ['low', 'medium', 'high'].includes(priority);
}

function validateStatus(status: string): status is 'pending' | 'in_progress' | 'completed' {
  return ['pending', 'in_progress', 'completed'].includes(status);
}

function filterTasks(
  tasks: Task[],
  filters: { status?: string; priority?: string; assignee?: string; tag?: string }
): Task[] {
  return tasks.filter(task => {
    if (filters.status && task.status !== filters.status) return false;
    if (filters.priority && task.priority !== filters.priority) return false;
    if (filters.assignee && task.assignee !== filters.assignee) return false;
    if (filters.tag && !task.tags.includes(filters.tag)) return false;
    return true;
  });
}

function sortTasks(tasks: Task[], sortBy: string, order: 'asc' | 'desc' = 'asc'): Task[] {
  return [...tasks].sort((a, b) => {
    let comparison = 0;
    switch (sortBy) {
      case 'createdAt':
        comparison = a.createdAt.getTime() - b.createdAt.getTime();
        break;
      case 'priority':
        const priorityOrder = { low: 1, medium: 2, high: 3 };
        comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
        break;
      case 'title':
        comparison = a.title.localeCompare(b.title);
        break;
      default:
        comparison = 0;
    }
    return order === 'desc' ? -comparison : comparison;
  });
}

// Middleware
function errorHandler(err: Error, req: Request, res: Response, next: NextFunction): void {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error', message: err.message });
}

// Routes
// GET /health - Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// GET /tasks - List all tasks
app.get('/tasks', (req: Request, res: Response) => {
  const { status, priority, assignee, tag, sortBy, order } = req.query;

  let result = Array.from(tasks.values());

  // Apply filters
  result = filterTasks(result, {
    status: status as string,
    priority: priority as string,
    assignee: assignee as string,
    tag: tag as string,
  });

  // Apply sorting
  if (sortBy) {
    result = sortTasks(result, sortBy as string, (order as 'asc' | 'desc') || 'asc');
  }

  res.json({ tasks: result, total: result.length });
});

// GET /tasks/:id - Get a specific task
app.get('/tasks/:id', (req: Request, res: Response) => {
  const task = tasks.get(req.params.id);
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }
  res.json(task);
});

// POST /tasks - Create a new task
app.post('/tasks', (req: Request, res: Response) => {
  const body: CreateTaskRequest = req.body;

  // Validate required fields
  if (!body.title) {
    res.status(400).json({ error: 'Title is required' });
    return;
  }

  if (!validateTitle(body.title)) {
    res.status(400).json({ error: 'Title must be between 1 and 200 characters' });
    return;
  }

  if (body.priority && !validatePriority(body.priority)) {
    res.status(400).json({ error: 'Invalid priority. Must be low, medium, or high' });
    return;
  }

  const now = new Date();
  const task: Task = {
    id: generateId(),
    title: body.title,
    description: body.description,
    status: 'pending',
    priority: body.priority || 'medium',
    createdAt: now,
    updatedAt: now,
    dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
    tags: body.tags || [],
    assignee: body.assignee,
  };

  tasks.set(task.id, task);
  res.status(201).json(task);
});

// PUT /tasks/:id - Update a task
app.put('/tasks/:id', (req: Request, res: Response) => {
  const task = tasks.get(req.params.id);
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  const body: UpdateTaskRequest = req.body;

  if (body.title !== undefined) {
    if (!validateTitle(body.title)) {
      res.status(400).json({ error: 'Title must be between 1 and 200 characters' });
      return;
    }
    task.title = body.title;
  }

  if (body.status !== undefined) {
    if (!validateStatus(body.status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }
    task.status = body.status;
  }

  if (body.priority !== undefined) {
    if (!validatePriority(body.priority)) {
      res.status(400).json({ error: 'Invalid priority' });
      return;
    }
    task.priority = body.priority;
  }

  if (body.description !== undefined) task.description = body.description;
  if (body.dueDate !== undefined) task.dueDate = new Date(body.dueDate);
  if (body.tags !== undefined) task.tags = body.tags;
  if (body.assignee !== undefined) task.assignee = body.assignee;

  task.updatedAt = new Date();
  tasks.set(task.id, task);

  res.json(task);
});

// DELETE /tasks/:id - Delete a task
app.delete('/tasks/:id', (req: Request, res: Response) => {
  if (!tasks.has(req.params.id)) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  tasks.delete(req.params.id);
  res.status(204).send();
});

// POST /tasks/:id/complete - Mark task as completed
app.post('/tasks/:id/complete', (req: Request, res: Response) => {
  const task = tasks.get(req.params.id);
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  task.status = 'completed';
  task.updatedAt = new Date();
  tasks.set(task.id, task);

  res.json(task);
});

// GET /stats - Get task statistics
app.get('/stats', (req: Request, res: Response) => {
  const allTasks = Array.from(tasks.values());

  const stats = {
    total: allTasks.length,
    byStatus: {
      pending: allTasks.filter(t => t.status === 'pending').length,
      in_progress: allTasks.filter(t => t.status === 'in_progress').length,
      completed: allTasks.filter(t => t.status === 'completed').length,
    },
    byPriority: {
      low: allTasks.filter(t => t.priority === 'low').length,
      medium: allTasks.filter(t => t.priority === 'medium').length,
      high: allTasks.filter(t => t.priority === 'high').length,
    },
    overdue: allTasks.filter(t =>
      t.dueDate && t.dueDate < new Date() && t.status !== 'completed'
    ).length,
  };

  res.json(stats);
});

// Error handling
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Task API running on port ${PORT}`);
});

export { app, Task, CreateTaskRequest, UpdateTaskRequest };
