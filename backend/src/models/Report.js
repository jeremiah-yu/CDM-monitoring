import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: {
      type: String,
      enum: ['student_performance', 'attendance', 'risk_analysis', 'class_summary', 'institution'],
      required: true,
    },
    generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    relatedStudent: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    format: { type: String, enum: ['pdf', 'csv', 'json'], default: 'pdf' },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
    filePath: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed' },
  },
  { timestamps: true }
);

export default mongoose.model('Report', reportSchema);
