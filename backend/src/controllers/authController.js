import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import User from '../models/User.js';

const generateToken = (id) =>
  jwt.sign({ id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

export const register = async (req, res) => {
  const { firstName, lastName, email, password, role, phone, department } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(400).json({ success: false, message: 'Email already registered' });
  }

  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
    role: role || 'student',
    phone,
    department,
  });

  res.status(201).json({
    success: true,
    data: { user, token: generateToken(user._id) },
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  if (!user.isActive) {
    return res.status(401).json({ success: false, message: 'Account is deactivated' });
  }

  res.json({
    success: true,
    data: { user, token: generateToken(user._id) },
  });
};

export const getMe = async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('linkedStudent')
    .populate('linkedChildren');
  res.json({ success: true, data: user });
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  // Always return success to prevent email enumeration
  res.json({
    success: true,
    message: user
      ? 'If an account exists, a reset link has been sent to your email.'
      : 'If an account exists, a reset link has been sent to your email.',
    simulation: true,
  });
};

export const getUsers = async (req, res) => {
  const { role, search } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) {
    filter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: users, count: users.length });
};

export const updateUser = async (req, res) => {
  const { firstName, lastName, phone, department, isActive, role } = req.body;
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { firstName, lastName, phone, department, isActive, role },
    { new: true, runValidators: true }
  );

  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, data: user });
};

export const deleteUser = async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, message: 'User deleted' });
};
