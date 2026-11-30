import Task from '../models/Task.js';
import Project from '../models/Project.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Analytics are always scoped to the signed-in user's permitted workspace.
export const analytics = asyncHandler(async (req, res) => {
  const projectFilter = req.user.role === 'Manager' ? { manager: req.user._id } : {};
  const projects = req.user.role === 'Employee'
    ? []
    : await Project.find(projectFilter).select('_id');
  const projectIds = projects.map((p) => p._id);
  const taskFilter = req.user.role === 'Employee'
    ? { assignee: req.user._id }
    : req.user.role === 'Manager'
      ? { project: { $in: projectIds } }
      : {};

  const dateFilter = {};
  if (req.query.from || req.query.to) {
    dateFilter.createdAt = {};
    if (req.query.from && !Number.isNaN(Date.parse(req.query.from))) dateFilter.createdAt.$gte = new Date(req.query.from);
    if (req.query.to && !Number.isNaN(Date.parse(req.query.to))) {
      const end = new Date(req.query.to);
      end.setHours(23, 59, 59, 999);
      dateFilter.createdAt.$lte = end;
    }
    if (!Object.keys(dateFilter.createdAt).length) delete dateFilter.createdAt;
  }
  const scopedFilter = { ...taskFilter, ...dateFilter };
  const [totalProjects, totalTasks, byStatus, byPriority, overdueTasks, employeePerformance, completedTasks, activeEmployees] = await Promise.all([
    req.user.role === 'Employee' ? Promise.resolve(0) : Project.countDocuments(projectFilter),
    Task.countDocuments(scopedFilter),
    Task.aggregate([{ $match: scopedFilter }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Task.aggregate([{ $match: scopedFilter }, { $group: { _id: '$priority', count: { $sum: 1 } } }]),
    Task.countDocuments({ ...scopedFilter, status: { $ne: 'Completed' }, deadline: { $lt: new Date() } }),
    req.user.role === 'Employee' ? Promise.resolve([]) : Task.aggregate([
      { $match: scopedFilter },
      { $group: { _id: '$assignee', total: { $sum: 1 }, completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } }, inProgress: { $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] } } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'employee' } },
      { $unwind: '$employee' },
      { $project: { name: '$employee.name', email: '$employee.email', total: 1, completed: 1, inProgress: 1 } },
      { $sort: { total: -1, name: 1 } }
    ]),
    Task.countDocuments({ ...scopedFilter, status: 'Completed' }),
    req.user.role === 'Employee' ? Promise.resolve(1) : User.countDocuments({ role: 'Employee', isActive: true })
  ]);
  const statusCounts = Object.fromEntries(['To Do', 'In Progress', 'Review', 'Completed'].map((status) => [status, byStatus.find((x) => x._id === status)?.count || 0]));
  res.json({ success: true, data: {
    totalProjects, totalTasks, completedTasks,
    pendingTasks: statusCounts['To Do'] + statusCounts.Review,
    toDoTasks: statusCounts['To Do'], inProgressTasks: statusCounts['In Progress'], reviewTasks: statusCounts.Review,
    overdueTasks, activeEmployees, byStatus, statusCounts, byPriority, employeePerformance,
    completionRate: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0
  } });
});
