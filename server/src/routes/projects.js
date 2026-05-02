const express = require('express');
const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');
const { validateProject } = require('../utils/validate');

const router = express.Router();

// All routes require authentication
router.use(auth);

// GET /api/projects — list projects for the current user
router.get('/', async (req, res) => {
  try {
    let projects;
    if (req.user.role === 'admin') {
      // Admins see all projects they own
      projects = await Project.find({ owner: req.user.id })
        .populate('members', 'name email')
        .sort('-createdAt');
    } else {
      // Members see projects they belong to
      projects = await Project.find({ members: req.user.id })
        .populate('members', 'name email')
        .populate('owner', 'name email')
        .sort('-createdAt');
    }

    // Attach task counts
    const projectsWithCounts = await Promise.all(
      projects.map(async (p) => {
        const taskCount = await Task.countDocuments({ project: p._id });
        return { ...p.toObject(), taskCount };
      })
    );

    res.json(projectsWithCounts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST /api/projects — create project (admin only)
router.post('/', requireRole('admin'), async (req, res) => {
  try {
    const errors = validateProject(req.body);
    if (errors.length) return res.status(400).json({ message: errors.join(', ') });

    const project = await Project.create({
      name: req.body.name,
      description: req.body.description || '',
      owner: req.user.id,
      members: [],
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/projects/:id — get project detail with tasks
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('members', 'name email role');

    if (!project) return res.status(404).json({ message: 'Project not found' });

    // Check access: admin owner or member
    const isOwner = project.owner._id.toString() === req.user.id;
    const isMember = project.members.some((m) => m._id.toString() === req.user.id);
    if (!isOwner && !isMember) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const tasks = await Task.find({ project: project._id })
      .populate('assignee', 'name email')
      .populate('createdBy', 'name email')
      .sort('-createdAt');

    res.json({ ...project.toObject(), tasks });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT /api/projects/:id — update project (admin only)
router.put('/:id', requireRole('admin'), async (req, res) => {
  try {
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      { name: req.body.name, description: req.body.description },
      { new: true, runValidators: true }
    );
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE /api/projects/:id — delete project and its tasks (admin only)
router.delete('/:id', requireRole('admin'), async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!project) return res.status(404).json({ message: 'Project not found' });

    await Task.deleteMany({ project: project._id });
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST /api/projects/:id/members — add member by email (admin only)
router.post('/:id/members', requireRole('admin'), async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const project = await Project.findOne({ _id: req.params.id, owner: req.user.id });
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ message: 'User not found with that email' });

    if (project.owner.toString() === user._id.toString()) {
      return res.status(400).json({ message: 'Owner is already part of the project' });
    }

    if (project.members.includes(user._id)) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    project.members.push(user._id);
    await project.save();

    const updated = await Project.findById(project._id)
      .populate('members', 'name email role')
      .populate('owner', 'name email');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE /api/projects/:id/members/:userId — remove member (admin only)
router.delete('/:id/members/:userId', requireRole('admin'), async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, owner: req.user.id });
    if (!project) return res.status(404).json({ message: 'Project not found' });

    project.members = project.members.filter((m) => m.toString() !== req.params.userId);
    await project.save();

    // Unassign any tasks from the removed member
    await Task.updateMany(
      { project: project._id, assignee: req.params.userId },
      { assignee: null }
    );

    const updated = await Project.findById(project._id)
      .populate('members', 'name email role')
      .populate('owner', 'name email');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
