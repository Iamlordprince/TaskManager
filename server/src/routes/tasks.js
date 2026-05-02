const express = require('express');
const Task = require('../models/Task');
const Project = require('../models/Project');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');
const { validateTask } = require('../utils/validate');

const router = express.Router();

// All routes require authentication
router.use(auth);

// GET /api/tasks — list tasks for the current user
router.get('/', async (req, res) => {
  try {
    const { project, status } = req.query;
    const filter = {};

    if (project) filter.project = project;
    if (status) filter.status = status;

    if (req.user.role !== 'admin') {
      // Members see only tasks assigned to them
      filter.assignee = req.user.id;
    }

    const tasks = await Task.find(filter)
      .populate('assignee', 'name email')
      .populate('project', 'name')
      .populate('createdBy', 'name email')
      .sort('-createdAt');

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST /api/tasks — create task (admin only)
router.post('/', requireRole('admin'), async (req, res) => {
  try {
    const errors = validateTask(req.body);
    if (errors.length) return res.status(400).json({ message: errors.join(', ') });

    // Verify project exists and user is owner
    const project = await Project.findOne({ _id: req.body.project, owner: req.user.id });
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const task = await Task.create({
      title: req.body.title,
      description: req.body.description || '',
      status: req.body.status || 'todo',
      dueDate: req.body.dueDate || null,
      assignee: req.body.assignee || null,
      project: req.body.project,
      createdBy: req.user.id,
    });

    const populated = await Task.findById(task._id)
      .populate('assignee', 'name email')
      .populate('project', 'name')
      .populate('createdBy', 'name email');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/tasks/:id — get task detail
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee', 'name email')
      .populate('project', 'name')
      .populate('createdBy', 'name email');

    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Access check: admin or assignee
    if (req.user.role !== 'admin' && task.assignee?._id?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT /api/tasks/:id — update task
router.put('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (req.user.role === 'admin') {
      // Admin can update all fields
      if (req.body.title !== undefined) task.title = req.body.title;
      if (req.body.description !== undefined) task.description = req.body.description;
      if (req.body.status !== undefined) task.status = req.body.status;
      if (req.body.dueDate !== undefined) task.dueDate = req.body.dueDate;
      if (req.body.assignee !== undefined) task.assignee = req.body.assignee;
    } else {
      // Members can only update status of their own tasks
      if (task.assignee?.toString() !== req.user.id) {
        return res.status(403).json({ message: 'You can only update your own tasks' });
      }
      if (req.body.status) {
        if (!['todo', 'in_progress', 'done'].includes(req.body.status)) {
          return res.status(400).json({ message: 'Invalid status' });
        }
        task.status = req.body.status;
      }
    }

    await task.save();

    const populated = await Task.findById(task._id)
      .populate('assignee', 'name email')
      .populate('project', 'name')
      .populate('createdBy', 'name email');

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE /api/tasks/:id — delete task (admin only)
router.delete('/:id', requireRole('admin'), async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
