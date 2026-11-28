import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const tokenFor = (user) => jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role });

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (password.length < 8) throw new HttpError(400, 'Password must contain at least 8 characters');
  const exists = await User.exists({ email: email.toLowerCase() });
  if (exists) throw new HttpError(409, 'Email is already registered');
  const user = await User.create({ name, email, password, role: 'Employee' });
  res.status(201).json({ success: true, data: { user: publicUser(user), token: tokenFor(user) } });
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
  if (!user || !user.isActive || !(await user.comparePassword(req.body.password))) throw new HttpError(401, 'Invalid email or password');
  res.json({ success: true, data: { user: publicUser(user), token: tokenFor(user) } });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: publicUser(req.user) } });
});
