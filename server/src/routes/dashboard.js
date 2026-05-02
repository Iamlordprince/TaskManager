const express = require('express');
const Task = require('../models/Task');
const Project = require('../models/Project');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

// GET /api/dashboard — summary stats for the current user
router.get('/', async (req, res) => {
  try {
    let filter = {};

    if (req.user.role !== 'admin') {
      // Members only see their own task stats
      filter.assignee = req.user.id;
    } else {
      // Admin sees stats for all projects they own
      const projects = await Project.find({ owner: req.user.id }).select('_id');
      const projectIds = projects.map((p) => p._id);
      filter.project = { $in: projectIds };
    }

    const [total, todo, inProgress, done, overdue] = await Promise.all([
      Task.countDocuments(filter),
      Task.countDocuments({ ...filter, status: 'todo' }),
      Task.countDocuments({ ...filter, status: 'in_progress' }),
      Task.countDocuments({ ...filter, status: 'done' }),
      Task.countDocuments({
        ...filter,
        status: { $ne: 'done' },
        dueDate: { $lt: new Date(), $ne: null },
      }),
    ]);

    // Recent tasks (last 5)
    const recentTasks = await Task.find(filter)
      .populate('assignee', 'name email')
      .populate('project', 'name')
      .sort('-createdAt')
      .limit(5);

    res.json({
      total,
      todo,
      inProgress,
      done,
      overdue,
      recentTasks,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
