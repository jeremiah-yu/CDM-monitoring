import mongoose from 'mongoose';

const riskPredictionSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    riskScore: { type: Number, required: true, min: 0, max: 100 },
    riskLevel: { type: String, enum: ['low', 'medium', 'high'], required: true },
    attendanceRate: { type: Number, required: true },
    gpa: { type: Number, required: true },
    behaviorIncidents: { type: Number, default: 0 },
    behaviorScore: { type: Number, default: 100 },
    factors: {
      attendanceImpact: { type: Number, default: 0 },
      gradeImpact: { type: Number, default: 0 },
      behaviorImpact: { type: Number, default: 0 },
    },
    recommendations: [{ type: String }],
    modelVersion: { type: String, default: '1.0.0' },
    predictedBy: { type: String, enum: ['ml_model', 'rule_based'], default: 'ml_model' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('RiskPrediction', riskPredictionSchema);
