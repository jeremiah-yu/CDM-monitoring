import Subject from '../models/Subject.js';

export const getSubjects = async (req, res) => {
  const { department, gradeLevel } = req.query;
  const filter = { isActive: true };
  if (department) filter.department = department;
  if (gradeLevel) filter.gradeLevel = gradeLevel;

  const subjects = await Subject.find(filter)
    .populate('teacher', 'firstName lastName email')
    .sort({ name: 1 });

  res.json({ success: true, data: subjects, count: subjects.length });
};

export const getSubject = async (req, res) => {
  const subject = await Subject.findById(req.params.id).populate('teacher', 'firstName lastName');
  if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
  res.json({ success: true, data: subject });
};

export const createSubject = async (req, res) => {
  const subject = await Subject.create(req.body);
  res.status(201).json({ success: true, data: subject });
};

export const updateSubject = async (req, res) => {
  const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
  res.json({ success: true, data: subject });
};

export const deleteSubject = async (req, res) => {
  const subject = await Subject.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
  res.json({ success: true, message: 'Subject deactivated' });
};
