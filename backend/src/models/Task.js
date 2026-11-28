import mongoose from 'mongoose';
const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, default: '', maxlength: 4000 },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deadline: { type: Date, required: true, index: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  status: { type: String, enum: ['To Do', 'In Progress', 'Review', 'Completed'], default: 'To Do', index: true },
  completedAt: { type: Date, default: null }
}, { timestamps: true, optimisticConcurrency: true });
taskSchema.index({ assignee: 1, status: 1, deadline: 1 });
taskSchema.virtual('isOverdue').get(function () {
  return this.status !== 'Completed' && this.deadline < new Date();
});
taskSchema.set('toJSON', { virtuals: true });
export default mongoose.model('Task', taskSchema);
