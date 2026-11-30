import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', index: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  action: { type: String, required: true },
  details: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });
schema.index({ createdAt: -1 });
export default mongoose.model('Activity', schema);
