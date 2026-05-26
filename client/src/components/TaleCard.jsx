import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Heart, MessageSquare, Bookmark, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const TaleCard = ({ tale, onLikeToggle, onFavoriteToggle }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Parse images JSON array
  let images = [];
  try {
    images = JSON.parse(tale.images);
  } catch (e) {
    images = [tale.images];
  }

  // Ensure image URLs point to the server
  const getImageUrl = (imgUrl) => {
    if (!imgUrl) return 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80';
    if (imgUrl.startsWith('http')) return imgUrl;
    return `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${imgUrl}`;
  };

  const handleNextImage = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handlePrevImage = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/tales/${tale.id}/like`);
      if (onLikeToggle) {
        onLikeToggle(tale.id, response.data.liked, response.data.likesCount);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleFavorite = async (e) => {
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/tales/${tale.id}/favorite`);
      if (onFavoriteToggle) {
        onFavoriteToggle(tale.id, response.data.favorited);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const formattedDate = new Date(tale.travelDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const isLiked = user && tale.likes?.some(like => like.userId === user.id);
  const isFavorited = user && tale.favorites?.some(fav => fav.userId === user.id);

  return (
    <div 
      onClick={() => navigate(`/tales/${tale.id}`)}
      className="group bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-slate-100 dark:border-slate-800 cursor-pointer flex flex-col h-full transform hover:-translate-y-1"
    >
      {/* Visual Header / Image Carousel */}
      <div className="relative h-56 overflow-hidden">
        {/* Images slider */}
        {images.length > 0 ? (
          <img
            src={getImageUrl(images[currentImageIndex])}
            alt={tale.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
            No Images
          </div>
        )}

        {/* Carousel controls */}
        {images.length > 1 && (
          <>
            <button
              onClick={handlePrevImage}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/70 hover:bg-white dark:bg-slate-800/70 dark:hover:bg-slate-800 text-slate-800 dark:text-white backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={handleNextImage}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/70 hover:bg-white dark:bg-slate-800/70 dark:hover:bg-slate-800 text-slate-800 dark:text-white backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            >
              <ChevronRight size={16} />
            </button>
            {/* Dots */}
            <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex space-x-1.5">
              {images.map((_, idx) => (
                <div
                  key={idx}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    idx === currentImageIndex ? 'bg-teal-500 w-3' : 'bg-white/60'
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {/* Category Tag */}
        <span className="absolute top-4 left-4 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900/60 dark:bg-slate-850/65 backdrop-blur-md rounded-full tracking-wide shadow-sm">
          {tale.category}
        </span>

        {/* Favorite Button */}
        <button
          onClick={handleFavorite}
          className={`absolute top-4 right-4 p-2 rounded-full backdrop-blur-md shadow-sm transition-all duration-300 hover:scale-110 ${
            isFavorited
              ? 'bg-amber-500/90 text-white'
              : 'bg-white/60 hover:bg-white dark:bg-slate-800/60 dark:hover:bg-slate-800 text-slate-850 dark:text-white'
          }`}
        >
          <Bookmark size={16} className={isFavorited ? 'fill-current' : ''} />
        </button>
      </div>

      {/* Info Body */}
      <div className="p-5 flex-grow flex flex-col justify-between">
        <div>
          {/* Location & Country */}
          <div className="flex items-center text-slate-500 dark:text-slate-400 text-xs font-medium mb-2 space-x-1">
            <MapPin size={12} className="text-teal-500" />
            <span className="truncate">{tale.location}, {tale.country}</span>
          </div>

          {/* Title */}
          <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100 mb-2 leading-snug group-hover:text-teal-500 dark:group-hover:text-teal-400 transition-colors line-clamp-1">
            {tale.title}
          </h3>

          {/* Description Snippet */}
          <p className="text-slate-600 dark:text-slate-350 text-sm line-clamp-2 mb-4 leading-relaxed">
            {tale.description}
          </p>
        </div>

        <div>
          {/* Metadata Divider */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-850 text-xs">
            {/* User Info */}
            <div className="flex items-center space-x-2">
              <img
                src={tale.user?.profileImage ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${tale.user.profileImage}` : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                alt={tale.user?.username}
                className="w-6 h-6 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              />
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {tale.user?.username}
              </span>
            </div>

            {/* Date */}
            <div className="flex items-center text-slate-450 dark:text-slate-500 space-x-1">
              <Calendar size={12} />
              <span>{formattedDate}</span>
            </div>
          </div>

          {/* Social Stats */}
          <div className="flex items-center justify-between mt-3.5 pt-3 border-t border-dashed border-slate-100 dark:border-slate-800/80">
            {/* Likes */}
            <button 
              onClick={handleLike}
              className={`flex items-center space-x-1.5 py-1 px-2.5 rounded-lg text-xs font-semibold transition-all hover:bg-slate-100 dark:hover:bg-slate-800/40 ${
                isLiked ? 'text-rose-500' : 'text-slate-500 dark:text-slate-400 hover:text-rose-500'
              }`}
            >
              <Heart size={14} className={isLiked ? 'fill-current animate-pulse' : ''} />
              <span>{tale._count?.likes ?? tale.likes?.length ?? 0}</span>
            </button>

            {/* Comments count */}
            <div className="flex items-center space-x-1.5 text-slate-550 dark:text-slate-400 py-1 px-2">
              <MessageSquare size={14} />
              <span>{tale._count?.comments ?? tale.comments?.length ?? 0} comments</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaleCard;
