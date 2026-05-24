import prisma from '../prisma/db.js';

// @desc    Add a comment to a travel tale
// @route   POST /api/tales/:id/comment
// @access  Private
export const addComment = async (req, res, next) => {
  try {
    const { id } = req.params; // taleId
    const { comment } = req.body;
    const userId = req.user.id;

    if (!comment) {
      res.status(400);
      throw new Error('Comment text is required');
    }

    // Check if tale exists
    const tale = await prisma.travelTale.findUnique({
      where: { id },
    });

    if (!tale) {
      res.status(404);
      throw new Error('Travel tale not found');
    }

    // Create comment
    const newComment = await prisma.comment.create({
      data: {
        comment,
        userId,
        taleId: id,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            profileImage: true,
          },
        },
      },
    });

    res.status(201).json(newComment);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private
export const deleteComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Find comment
    const comment = await prisma.comment.findUnique({
      where: { id },
    });

    if (!comment) {
      res.status(404);
      throw new Error('Comment not found');
    }

    // Verify ownership
    if (comment.userId !== userId) {
      res.status(403);
      throw new Error('Not authorized to delete this comment');
    }

    await prisma.comment.delete({
      where: { id },
    });

    res.status(200).json({ message: 'Comment deleted successfully' });
  } catch (error) {
    next(error);
  }
};
