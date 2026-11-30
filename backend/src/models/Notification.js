import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  message: { type: String, required: true },
  task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
  readAt: { type: Date, default: null }
}, { timestamps: true });
schema.index({ recipient:  1, readAt: 1, createdAt: -1 });
export default mongoose.model('Notification', schema);
