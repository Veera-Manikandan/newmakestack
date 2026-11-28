import Task from '../models/Task.js';
import Project from '../models/Project.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { pagination } from '../utils/pagination.js';
import { logActivity } from '../services/activityService.js';

async function canManageProject(user, projectId) {
  const project = await Project.findById(projectId);
  return project && (user.role === 'Admin' || String(project.manager) === String(user._id)) ? project : null;
}

export const listTasks = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = pagination(req.query);
  const filter = req.user.role === 'Employee' ? { assignee: req.user._id } : {};
  if (req.user.role === 'Manager') {
    const managedProjects = await Project.find({ manager: req.user._id }).distinct('_id');
    filter.project = { $in: managedProjects };
  }
  if (req.query.project) filter.project = req.query.project;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;
  if (req.query.assignee && req.user.role !== 'Employee') filter.assignee = req.query.assignee;
  const [items, total] = await Promise.all([
    Task.find(filter).populate('assignee', 'name email').populate('project', 'name').populate('createdBy', 'name').sort(sort).skip(skip).limit(limit),
    Task.countDocuments(filter)
  ]);
  res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const createTask = asyncHandler(async (req, res) => {
  const project = await canManageProject(req.user, req.body.project);
  if (!project) throw new HttpError(403, 'You cannot create tasks for this project');
  if (project.status !== 'Active') throw new HttpError(400, 'Cannot add tasks to an archived project');
  const assignee = await User.findOne({ _id: req.body.assignee, role: 'Employee', isActive: true });
  if (!assignee) throw new HttpError(400, 'Assignee must be an active employee');
  if (project.members.length && !project.members.some(id => String(id) === String(assignee._id))) throw new HttpError(400, 'Assignee is not a member of this project');
  if (!project.members.some(id => String(id) === String(assignee._id))) {
    project.members.push(assignee._id);
    await project.save();
  }
  const task = await Task.create({ ...req.body, createdBy: req.user._id });
  await Notification.create({ recipient: assignee._id, task: task._id, message: `You have been assigned: ${task.title}` });
  await logActivity({ actor: req.user._id, task: task._id, project: project._id, action: 'TASK_ASSIGNED', details: { assignee: assignee._id } });
  res.status(201).json({ success: true, data: task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new HttpError(404, 'Task not found');
  const manager = req.user.role !== 'Employee';
  if (manager) {
    const project = await canManageProject(req.user, task.project);
    if (!project) throw new HttpError(403, 'You cannot edit this task');
  } else if (String(task.assignee) !== String(req.user._id)) {
    throw new HttpError(403, 'You can only update your assigned tasks');
  }
  if (req.body.version === undefined || Number(req.body.version) !== task.__v) throw new HttpError(409, 'Task was changed by another user. Refresh and retry.');
  const allowed = manager ? ['title','description','deadline','priority','status','assignee'] : ['status'];
  const before = { status: task.status, assignee: String(task.assignee) };
  allowed.forEach(key => { if (req.body[key] !== undefined) task[key] = req.body[key]; });
  if (task.status === 'Completed' && before.status !== 'Completed') task.completedAt = new Date();
  if (task.status !== 'Completed') task.completedAt = null;
  try { await task.save(); }
  catch (err) {
    if (err.name === 'VersionError') throw new HttpError(409, 'Task was changed by another user. Refresh and retry.');
    throw err;
  }
  if (String(task.assignee) !== before.assignee) {
    await Notification.create({ recipient: task.assignee, task: task._id, message: `You have been assigned: ${task.title}` });
  }
  await logActivity({ actor: req.user._id, task: task._id, project: task.project, action: task.status === 'Completed' ? 'TASK_COMPLETED' : 'TASK_UPDATED', details: { before, after: { status: task.status, assignee: task.assignee } } });
  res.json({ success: true, data: task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new HttpError(404, 'Task not found');
  const project = await canManageProject(req.user, task.project);
  if (!project) throw new HttpError(403, 'You cannot delete this task');
  await task.deleteOne();
  await logActivity({ actor: req.user._id, project: task.project, action: 'TASK_DELETED', details: { taskId: task._id } });
  res.json({ success: true, message: 'Task deleted' });
});
