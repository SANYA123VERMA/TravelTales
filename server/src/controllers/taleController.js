import prisma from '../prisma/db.js';
import { calculateUserBadges } from './userController.js';

const updateUserCountries = async (userId) => {
  const userTales = await prisma.travelTale.findMany({
    where: { userId },
    select: { country: true }
  });
  const countries = [...new Set(userTales.map(t => t.country).filter(Boolean))];
  await prisma.user.update({
    where: { id: userId },
    data: { countriesVisited: JSON.stringify(countries) }
  });
};

// @desc    Create a new travel tale
// @route   POST /api/tales
// @access  Private
export const createTale = async (req, res, next) => {
  try {
    const { title, description, location, country, travelDate, category, videos, tags, expenses, itinerary } = req.body;

    if (!title || !description || !location || !country || !travelDate || !category) {
      res.status(400);
      throw new Error('Please fill in all required fields');
    }

    // Handle multiple uploaded files
    let imagesArray = [];
    if (req.files && req.files.length > 0) {
      imagesArray = req.files.map(file => `/uploads/${file.filename}`);
    } else {
      res.status(400);
      throw new Error('Please upload at least one image');
    }

    // Create the tale
    const tale = await prisma.travelTale.create({
      data: {
        title,
        description,
        location,
        country,
        travelDate: new Date(travelDate),
        category,
        images: JSON.stringify(imagesArray), // Save array as JSON string
        videos: videos || "[]",
        tags: tags || "[]",
        expenses: expenses || "{}",
        itinerary: itinerary || "[]",
        userId: req.user.id,
      },
      include: {
        user: {
          select: {
            username: true,
            profileImage: true,
          },
        },
      },
    });

    // Update statistics & badges
    await updateUserCountries(req.user.id);
    await calculateUserBadges(req.user.id);

    res.status(201).json(tale);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all tales (with search, filtering, and pagination)
// @route   GET /api/tales
// @access  Public
export const getTales = async (req, res, next) => {
  try {
    const { search, country, category, page = 1, limit = 9 } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build Prisma query filters
    const where = {};

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } },
        { country: { contains: search } },
      ];
    }

    if (country) {
      where.country = { equals: country };
    }

    if (category) {
      where.category = { equals: category };
    }

    // Fetch matching tales
    const total = await prisma.travelTale.count({ where });
    const tales = await prisma.travelTale.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        user: {
          select: {
            username: true,
            profileImage: true,
          },
        },
        likes: {
          select: {
            userId: true,
          },
        },
        favorites: {
          select: {
            userId: true,
          },
        },
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
    });

    res.status(200).json({
      tales,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get trending tales (most liked)
// @route   GET /api/tales/trending
// @access  Public
export const getTrendingTales = async (req, res, next) => {
  try {
    // Get all tales, sort on server-side or do relation counts
    // For simplicity with SQLite, we query with counts and sort them in JS
    const tales = await prisma.travelTale.findMany({
      include: {
        user: {
          select: {
            username: true,
            profileImage: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
      take: 6,
    });

    const sortedTales = tales
      .sort((a, b) => b._count.likes - a._count.likes)
      .slice(0, 6);

    res.status(200).json(sortedTales);
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single travel tale
// @route   GET /api/tales/:id
// @access  Public
export const getTaleById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const currentUserId = req.query.userId; // Optional, to check if liked/favorited

    const tale = await prisma.travelTale.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            profileImage: true,
            bio: true,
          },
        },
        comments: {
          orderBy: {
            createdAt: 'desc',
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
        },
        likes: {
          select: {
            userId: true,
          },
        },
        favorites: {
          select: {
            userId: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
    });

    if (!tale) {
      res.status(404);
      throw new Error('Travel tale not found');
    }

    // Check if the current user has liked or favorited
    let isLiked = false;
    let isFavorited = false;

    if (currentUserId) {
      isLiked = tale.likes.some(like => like.userId === currentUserId);
      isFavorited = tale.favorites.some(fav => fav.userId === currentUserId);
    }

    res.status(200).json({
      ...tale,
      isLiked,
      isFavorited,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a travel tale
// @route   PUT /api/tales/:id
// @access  Private
export const updateTale = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, location, country, travelDate, category, videos, tags, expenses, itinerary } = req.body;

    const tale = await prisma.travelTale.findUnique({
      where: { id },
    });

    if (!tale) {
      res.status(404);
      throw new Error('Travel tale not found');
    }

    // Verify ownership
    if (tale.userId !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized to edit this tale');
    }

    // Check if images are uploaded
    let imagesArray = JSON.parse(tale.images);
    if (req.files && req.files.length > 0) {
      imagesArray = req.files.map(file => `/uploads/${file.filename}`);
    }

    const updatedTale = await prisma.travelTale.update({
      where: { id },
      data: {
        title: title || tale.title,
        description: description || tale.description,
        location: location || tale.location,
        country: country || tale.country,
        travelDate: travelDate ? new Date(travelDate) : tale.travelDate,
        category: category || tale.category,
        images: JSON.stringify(imagesArray),
        videos: videos !== undefined ? videos : tale.videos,
        tags: tags !== undefined ? tags : tale.tags,
        expenses: expenses !== undefined ? expenses : tale.expenses,
        itinerary: itinerary !== undefined ? itinerary : tale.itinerary,
      },
      include: {
        user: {
          select: {
            username: true,
            profileImage: true,
          },
        },
      },
    });

    // Update statistics & badges
    await updateUserCountries(tale.userId);
    await calculateUserBadges(tale.userId);

    res.status(200).json(updatedTale);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a travel tale
// @route   DELETE /api/tales/:id
// @access  Private
export const deleteTale = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tale = await prisma.travelTale.findUnique({
      where: { id },
    });

    if (!tale) {
      res.status(404);
      throw new Error('Travel tale not found');
    }

    // Verify ownership
    if (tale.userId !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized to delete this tale');
    }

    const userId = tale.userId;

    await prisma.travelTale.delete({
      where: { id },
    });

    // Update statistics & badges after deletion
    await updateUserCountries(userId);
    await calculateUserBadges(userId);

    res.status(200).json({ message: 'Travel tale deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle Like on a travel tale
// @route   POST /api/tales/:id/like
// @access  Private
export const toggleLikeTale = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if tale exists
    const tale = await prisma.travelTale.findUnique({
      where: { id },
    });

    if (!tale) {
      res.status(404);
      throw new Error('Travel tale not found');
    }

    // Check if already liked
    const existingLike = await prisma.like.findUnique({
      where: {
        userId_taleId: {
          userId,
          taleId: id,
        },
      },
    });

    let liked = false;

    if (existingLike) {
      // Unlike
      await prisma.like.delete({
        where: {
          userId_taleId: {
            userId,
            taleId: id,
          },
        },
      });
      liked = false;
    } else {
      // Like
      await prisma.like.create({
        data: {
          userId,
          taleId: id,
        },
      });
      liked = true;
    }

    // Get updated likes count
    const likesCount = await prisma.like.count({
      where: { taleId: id },
    });

    res.status(200).json({ liked, likesCount });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle Favorite on a travel tale
// @route   POST /api/tales/:id/favorite
// @access  Private
export const toggleFavoriteTale = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if tale exists
    const tale = await prisma.travelTale.findUnique({
      where: { id },
    });

    if (!tale) {
      res.status(404);
      throw new Error('Travel tale not found');
    }

    // Check if already favorited
    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        userId_taleId: {
          userId,
          taleId: id,
        },
      },
    });

    let favorited = false;

    if (existingFavorite) {
      // Unfavorite
      await prisma.favorite.delete({
        where: {
          userId_taleId: {
            userId,
            taleId: id,
          },
        },
      });
      favorited = false;
    } else {
      // Favorite
      await prisma.favorite.create({
        data: {
          userId,
          taleId: id,
        },
      });
      favorited = true;
    }

    res.status(200).json({ favorited });
  } catch (error) {
    next(error);
  }
};
