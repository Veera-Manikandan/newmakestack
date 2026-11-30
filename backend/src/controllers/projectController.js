import Project from '../models/Project.js';
import User from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { pagination } from '../utils/pagination.js';
import { logActivity } from '../services/activityService.js';

export const listProjects = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = pagination(req.query);
  const filter = req.user.role === 'Admin' ? {} :
    req.user.role === 'Manager' ? { manager: req.user._id } : { members: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  const [items, total] = await Promise.all([
    Project.find(filter).populate('manager', 'name email').populate('members', 'name email').sort(sort).skip(skip).limit(limit),
    Project.countDocuments(filter)
  ]);
  res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const createProject = asyncHandler(async (req, res) => {
  const managerId = req.user.role === 'Admin' && req.body.manager ? req.body.manager : req.user._id;
  const manager = await User.findOne({ _id: managerId, role: 'Manager', isActive: true });
  if (!manager) throw new HttpError(400, 'A valid active Manager is required');
  const members = req.body.members || [];
  const validMembers = await User.countDocuments({ _id: { $in: members }, role: 'Employee', isActive: true });
  if (validMembers !== members.length) throw new HttpError(400, 'All members must be active employees');
  const project = await Project.create({ ...req.body, manager: managerId, members, createdBy: req.user._id });
  await logActivity({ actor: req.user._id, project: project._id, action: 'PROJECT_CREATED' });
  res.status(201).json({ success: true, data: project });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new HttpError(404, 'Project not found');
  if (req.user.role !== 'Admin' && String(project.manager) !== String(req.user._id)) throw new HttpError(403, 'Not your project');
  const fields = ['name', 'description', 'members', 'status'];
  fields.forEach(k => { if (req.body[k] !== undefined) project[k] = req.body[k]; });
  if (req.body.manager && req.user.role === 'Admin') project.manager = req.body.manager;
  await project.save();
  await logActivity({ actor: req.user._id, project: project._id, action: 'PROJECT_UPDATED' });
  res.json({ success: true, data: project });
});
