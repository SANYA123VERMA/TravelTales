import prisma from '../prisma/db.js';
import { createNotification } from './notificationController.js';

// Helper to recalculate user badges based on stories and countries
export const calculateUserBadges = async (userId) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { tales: true }
    });
    if (!user) return [];

    const tales = user.tales;
    const badges = [];

    // Parse countries visited
    let countries = [];
    try {
      countries = JSON.parse(user.countriesVisited || '[]');
    } catch (e) {
      countries = [];
    }

    if (countries.length >= 3) {
      badges.push("World Wanderer");
    }

    const mountainCount = tales.filter(t => t.category.toLowerCase().includes('mountain') || t.category.toLowerCase().includes('hill')).length;
    const beachCount = tales.filter(t => t.category.toLowerCase().includes('beach') || t.category.toLowerCase().includes('coast')).length;
    const adventureCount = tales.filter(t => t.category.toLowerCase().includes('adventure')).length;
    const soloCount = tales.filter(t => t.category.toLowerCase().includes('solo')).length;

    if (mountainCount >= 1) {
      badges.push("Mountain Explorer");
    }
    if (beachCount >= 1) {
      badges.push("Beach Lover");
    }
    if (soloCount >= 1) {
      badges.push("Solo Traveler");
    }
    if (adventureCount >= 3) {
      badges.push("Adventure Master");
    }

    // Save if changed
    let currentBadges = [];
    try {
      currentBadges = JSON.parse(user.badges || '[]');
    } catch (e) {
      currentBadges = [];
    }

    const badgesChanged = badges.length !== currentBadges.length || badges.some(b => !currentBadges.includes(b));
    if (badgesChanged) {
      await prisma.user.update({
        where: { id: userId },
        data: { badges: JSON.stringify(badges) }
      });

      // Create notification for new badges
      const newBadges = badges.filter(b => !currentBadges.includes(b));
      for (const badge of newBadges) {
        await createNotification(userId, 'badge', `Congratulations! You have unlocked the "${badge}" badge! 🏆`);
      }
    }

    return badges;
  } catch (error) {
    console.error('Error calculating badges:', error);
    return [];
  }
};

// @desc    Get user profile by username
// @route   GET /api/users/:username
// @access  Public
export const getUserProfile = async (req, res, next) => {
  try {
    const { username } = req.params;
    const currentUserId = req.query.currentUserId; // Optional, to check if following

    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        email: true,
        profileImage: true,
        bio: true,
        countriesVisited: true,
        followers: true,
        following: true,
        badges: true,
        createdAt: true,
        tales: {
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
            _count: {
              select: {
                likes: true,
                comments: true,
              },
            },
          },
        },
        _count: {
          select: {
            tales: true,
            comments: true,
            likes: true,
          },
        },
      },
    });

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    // Recalculate badges in background/realtime
    const updatedBadges = await calculateUserBadges(user.id);

    // Get total likes received by the user's tales
    const tales = await prisma.travelTale.findMany({
      where: { userId: user.id },
      select: {
        _count: {
          select: {
            likes: true,
          },
        },
      },
    });

    const totalLikesReceived = tales.reduce((acc, tale) => acc + tale._count.likes, 0);

    // Parse followers and following list
    let followersList = [];
    let followingList = [];
    try {
      followersList = JSON.parse(user.followers || '[]');
    } catch (e) { followersList = []; }

    try {
      followingList = JSON.parse(user.following || '[]');
    } catch (e) { followingList = []; }

    const isFollowing = currentUserId ? followersList.includes(currentUserId) : false;

    res.status(200).json({
      ...user,
      badges: JSON.stringify(updatedBadges),
      isFollowing,
      stats: {
        talesCount: user._count.tales,
        likesReceived: totalLikesReceived,
        followersCount: followersList.length,
        followingCount: followingList.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { username, bio, email, countriesVisited } = req.body;

    if (username) {
      const existingUser = await prisma.user.findFirst({
        where: {
          username,
          NOT: { id: userId },
        },
      });
      if (existingUser) {
        res.status(400);
        throw new Error('Username is already taken');
      }
    }

    if (email) {
      const existingEmail = await prisma.user.findFirst({
        where: {
          email,
          NOT: { id: userId },
        },
      });
      if (existingEmail) {
        res.status(400);
        throw new Error('Email is already taken');
      }
    }

    let profileImage = req.user.profileImage;
    if (req.file) {
      profileImage = `/uploads/${req.file.filename}`;
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        username: username || req.user.username,
        email: email || req.user.email,
        bio: bio !== undefined ? bio : req.user.bio,
        countriesVisited: countriesVisited !== undefined ? countriesVisited : req.user.countriesVisited,
        profileImage,
      },
      select: {
        id: true,
        username: true,
        email: true,
        profileImage: true,
        bio: true,
        countriesVisited: true,
        followers: true,
        following: true,
        badges: true,
      },
    });

    // Recalculate badges in case countriesVisited changed
    await calculateUserBadges(userId);

    res.status(200).json(updatedUser);
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's favorites
// @route   GET /api/users/profile/favorites
// @access  Private
export const getUserFavorites = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const favorites = await prisma.favorite.findMany({
      where: { userId },
      include: {
        tale: {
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
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const favoritedTales = favorites.map(fav => fav.tale);
    res.status(200).json(favoritedTales);
  } catch (error) {
    next(error);
  }
};

// @desc    Follow/Unfollow user
// @route   POST /api/users/:id/follow
// @access  Private
export const followUser = async (req, res, next) => {
  try {
    const targetId = req.params.id;
    const currentUserId = req.user.id;

    if (targetId === currentUserId) {
      res.status(400);
      throw new Error('You cannot follow yourself');
    }

    const targetUser = await prisma.user.findUnique({ where: { id: targetId } });
    const currentUser = await prisma.user.findUnique({ where: { id: currentUserId } });

    if (!targetUser || !currentUser) {
      res.status(404);
      throw new Error('User not found');
    }

    let targetFollowers = [];
    let currentFollowing = [];

    try {
      targetFollowers = JSON.parse(targetUser.followers || '[]');
    } catch (e) { targetFollowers = []; }

    try {
      currentFollowing = JSON.parse(currentUser.following || '[]');
    } catch (e) { currentFollowing = []; }

    let isFollowingNow = false;

    if (targetFollowers.includes(currentUserId)) {
      // Unfollow
      targetFollowers = targetFollowers.filter(id => id !== currentUserId);
      currentFollowing = currentFollowing.filter(id => id !== targetId);
      isFollowingNow = false;
    } else {
      // Follow
      targetFollowers.push(currentUserId);
      currentFollowing.push(targetId);
      isFollowingNow = true;

      // Create notification
      await createNotification(
        targetId, 
        'follow', 
        `@${currentUser.username} started following you!`
      );
    }

    // Update target
    await prisma.user.update({
      where: { id: targetId },
      data: { followers: JSON.stringify(targetFollowers) }
    });

    // Update current
    await prisma.user.update({
      where: { id: currentUserId },
      data: { following: JSON.stringify(currentFollowing) }
    });

    res.status(200).json({ 
      isFollowing: isFollowingNow,
      followersCount: targetFollowers.length,
      followingCount: currentFollowing.length
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get top users leaderboard
// @route   GET /api/users/profile/leaderboard
// @access  Public
export const getLeaderboard = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        profileImage: true,
        bio: true,
        countriesVisited: true,
        badges: true,
        tales: {
          select: {
            _count: {
              select: {
                likes: true
              }
            }
          }
        },
        _count: {
          select: {
            tales: true
          }
        }
      }
    });

    const leaderboard = users.map(user => {
      // Get countries count
      let countriesCount = 0;
      try {
        countriesCount = JSON.parse(user.countriesVisited || '[]').length;
      } catch (e) { countriesCount = 0; }

      // Get badges count
      let badgesCount = 0;
      try {
        badgesCount = JSON.parse(user.badges || '[]').length;
      } catch (e) { badgesCount = 0; }

      // Get total likes received
      const totalLikes = user.tales.reduce((acc, t) => acc + t._count.likes, 0);
      const storiesCount = user._count.tales;

      // Score formula: (storiesCount * 10) + (likesReceived * 2) + (countriesCount * 5)
      const score = (storiesCount * 10) + (totalLikes * 2) + (countriesCount * 5);

      return {
        id: user.id,
        username: user.username,
        profileImage: user.profileImage,
        bio: user.bio,
        storiesCount,
        likesReceived: totalLikes,
        countriesCount,
        badgesCount,
        score
      };
    });

    // Sort by score descending
    leaderboard.sort((a, b) => b.score - a.score);

    res.status(200).json(leaderboard.slice(0, 10)); // Top 10
  } catch (error) {
    next(error);
  }
};
