import mongoose from 'mongoose';

const behaviorSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    incidentType: {
      type: String,
      enum: ['positive', 'warning', 'minor', 'major', 'critical'],
      required: true,
    },
    description: { type: String, required: true },
    date: { type: Date, default: Date.now },
    location: { type: String, default: '' },
    actionTaken: { type: String, default: '' },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Behavior', behaviorSchema);
