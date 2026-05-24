import Notification from '../models/Notification.js';

export const getNotifications = async (req, res) => {
  const { isRead, category, type } = req.query;
  const filter = { recipient: req.user._id };
  if (isRead !== undefined) filter.isRead = isRead === 'true';
  if (category) filter.category = category;
  if (type) filter.type = type;

  const notifications = await Notification.find(filter)
    .populate('relatedStudent', 'firstName lastName studentId')
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });

  res.json({ success: true, data: notifications, unreadCount });
};

export const createNotification = async (req, res) => {
  const notification = await Notification.create(req.body);
  res.status(201).json({ success: true, data: notification });
};

export const markAsRead = async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { isRead: true },
    { new: true }
  );
  if (!notification) return res.status(404).json({ success: false, message: 'Notification not found' });
  res.json({ success: true, data: notification });
};

export const markAllAsRead = async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
  res.json({ success: true, message: 'All notifications marked as read' });
};

export const deleteNotification = async (req, res) => {
  const notification = await Notification.findOneAndDelete({
    _id: req.params.id,
    recipient: req.user._id,
  });
  if (!notification) return res.status(404).json({ success: false, message: 'Notification not found' });
  res.json({ success: true, message: 'Notification deleted' });
};

export const simulateEmail = async (req, res) => {
  const { recipientId, title, message, relatedStudent } = req.body;

  const notification = await Notification.create({
    recipient: recipientId,
    title,
    message,
    type: 'email_simulation',
    category: 'system',
    relatedStudent,
    emailSent: true,
    metadata: { simulatedAt: new Date(), simulatedBy: req.user._id },
  });

  res.json({
    success: true,
    data: notification,
    message: 'Email notification simulated successfully',
  });
};
