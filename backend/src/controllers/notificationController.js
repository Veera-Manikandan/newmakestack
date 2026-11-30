import Notification from '../models/Notification.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { pagination } from '../utils/pagination.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = pagination(req.query);
  const [data, total] = await Promise.all([
    Notification.find({ recipient: req.user._id }).populate('task', 'title status').sort(sort).skip(skip).limit(limit),
    Notification.countDocuments({ recipient: req.user._id })
  ]);
  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});
export const markRead = asyncHandler(async (req, res) => {
  const item = await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id }, { readAt: new Date() }, { new: true });
  if (!item) throw new HttpError(404, 'Notification not found');
  res.json({ success: true, data: item });
});
