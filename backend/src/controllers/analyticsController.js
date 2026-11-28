import Task from '../models/Task.js';
import Project from '../models/Project.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const analytics = asyncHandler(async (req, res) => {
  const projectFilter = req.user.role === 'Manager' ? { manager: req.user._id } : {};
  const projects = await Project.find(projectFilter).select('_id');
  const projectIds = projects.map((p) => p._id);
  const taskFilter = req.user.role === 'Manager' ? { project: { $in: projectIds } } : {};

  const [totalProjects, totalTasks, byStatus, byPriority, overdue, byEmployee, completedTasks, employees] = await Promise.all([
    Project.countDocuments(projectFilter),
    Task.countDocuments(taskFilter),
    Task.aggregate([{ $match: taskFilter }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Task.aggregate([{ $match: taskFilter }, { $group: { _id: '$priority', count: { $sum: 1 } } }]),
    Task.countDocuments({ ...taskFilter, status: { $ne: 'Completed' }, deadline: { $lt: new Date() } }),
    Task.aggregate([
      { $match: taskFilter },
      { $group: { _id: '$assignee', total: { $sum: 1 }, completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'employee' } },
      { $unwind: '$employee' },
      { $project: { name: '$employee.name', total: 1, completed: 1 } }
    ]),
    Task.countDocuments({ ...taskFilter, status: 'Completed' }),
    User.countDocuments({ role: 'Employee', isActive: true })
  ]);
  res.json({ success: true, data: { totalProjects, totalTasks, completedTasks, pendingTasks: totalTasks - completedTasks, overdueTasks: overdue, activeEmployees: employees, byStatus, byPriority, employeePerformance: byEmployee } });
});
