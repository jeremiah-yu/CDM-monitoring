import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, unique: true, trim: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['male', 'female', 'other'], default: 'other' },
    gradeLevel: { type: String, required: true },
    section: { type: String, required: true },
    department: { type: String, required: true },
    enrollmentDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['active', 'inactive', 'graduated', 'transferred'], default: 'active' },
    parentEmail: { type: String, trim: true },
    parentPhone: { type: String, trim: true },
    address: { type: String, trim: true },
    userAccount: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    gpa: { type: Number, default: 0, min: 0, max: 4 },
    attendanceRate: { type: Number, default: 100, min: 0, max: 100 },
    behaviorScore: { type: Number, default: 100, min: 0, max: 100 },
    riskLevel: { type: String, enum: ['low', 'medium', 'high', 'unknown'], default: 'unknown' },
    riskScore: { type: Number, default: 0, min: 0, max: 100 },
    avatar: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

studentSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

studentSchema.set('toJSON', { virtuals: true });
studentSchema.set('toObject', { virtuals: true });

export default mongoose.model('Student', studentSchema);
