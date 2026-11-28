import User from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { pagination } from '../utils/pagination.js';

export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = pagination(req.query);
  const filter = req.user.role === 'Manager' ? { role: 'Employee' } : {};
  if (req.query.role && req.user.role === 'Admin') filter.role = req.query.role;
  if (req.query.active !== undefined) filter.isActive = req.query.active === 'true';
  const [items, total] = await Promise.all([
    User.find(filter).select('-password').sort(sort).skip(skip).limit(limit),
    User.countDocuments(filter)
  ]);
  res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!['Manager', 'Employee'].includes(role)) throw new HttpError(400, 'Admin role cannot be assigned through this endpoint');
  const user = await User.create({ name, email, password, role });
  res.status(201).json({ success: true, data: { id: user._id, name: user.name, email: user.email, role: user.role } });
});

export const updateUser = asyncHandler(async (req, res) => {
  const allowed = {};
  for (const key of ['name', 'role', 'isActive']) if (req.body[key] !== undefined) allowed[key] = req.body[key];
  const user = await User.findByIdAndUpdate(req.params.id, allowed, { new: true, runValidators: true }).select('-password');
  if (!user) throw new HttpError(404, 'User not found');
  res.json({ success: true, data: user });
});
