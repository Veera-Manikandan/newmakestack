import Activity from '../models/Activity.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { pagination } from '../utils/pagination.js';
export const listActivities = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = pagination(req.query);
  const filter = {};
  if (req.query.task) filter.task = req.query.task;
  if (req.query.project) filter.project = req.query.project;
  const [data, total] = await Promise.all([
    Activity.find(filter).populate('actor', 'name email').populate('task', 'title').populate('project', 'name').sort(sort).skip(skip).limit(limit),
    Activity.countDocuments(filter)
  ]);
  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});
