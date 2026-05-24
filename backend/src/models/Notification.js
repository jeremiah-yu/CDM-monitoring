import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['alert', 'warning', 'info', 'success', 'email_simulation'],
      default: 'info',
    },
    category: {
      type: String,
      enum: ['attendance', 'grades', 'behavior', 'risk', 'system', 'general'],
      default: 'general',
    },
    relatedStudent: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    isRead: { type: Boolean, default: false },
    emailSent: { type: Boolean, default: false },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model('Notification', notificationSchema);
