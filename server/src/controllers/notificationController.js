import prisma from '../prisma/db.js';

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(notifications);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a notification
// @route   DELETE /api/notifications/:id
// @access  Private
export const deleteNotification = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await prisma.notification.findUnique({
      where: { id }
    });

    if (!notification) {
      res.status(404);
      throw new Error('Notification not found');
    }

    if (notification.userId !== userId) {
      res.status(403);
      throw new Error('Not authorized to delete this notification');
    }

    await prisma.notification.delete({
      where: { id }
    });

    res.status(200).json({ message: 'Notification deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear all notifications
// @route   DELETE /api/notifications
// @access  Private
export const clearNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;

    await prisma.notification.deleteMany({
      where: { userId }
    });

    res.status(200).json({ message: 'All notifications cleared' });
  } catch (error) {
    next(error);
  }
};

// Helper function to create a notification in database
export const createNotification = async (userId, type, message) => {
  try {
    await prisma.notification.create({
      data: {
        userId,
        type,
        message
      }
    });
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};
