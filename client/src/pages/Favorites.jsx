import React, { useEffect, useState } from 'react';
import { Bookmark, MapPin, Heart } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import TaleCard from '../components/TaleCard';

const Favorites = () => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        setLoading(true);
        const response = await axios.get((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/users/profile/favorites');
        setFavorites(response.data);
      } catch (error) {
        console.error('Error fetching favorites:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFavorites();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Fetching favorited tales...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-16 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8 pb-6 border-b border-slate-200 dark:border-slate-800">
          <h1 className="font-display font-black text-3xl text-slate-850 dark:text-white tracking-tight flex items-center space-x-2">
            <Bookmark className="text-teal-500" />
            <span>Saved Favorites</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">
            Browse through your saved destinations and bookmark details
          </p>
        </div>

        {favorites.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in">
            {favorites.map((tale) => (
              <TaleCard
                key={tale.id}
                tale={tale}
                onLikeToggle={(id, liked, count) => {
                  setFavorites(prev => prev.map(t => t.id === id ? { ...t, likes: liked ? [{userId: 'user'}] : [], _count: { ...t._count, likes: count } } : t));
                }}
                onFavoriteToggle={(id, favorited) => {
                  // Remove from list immediately if unfavorited on the favorites page
                  if (!favorited) {
                    setFavorites(prev => prev.filter(t => t.id !== id));
                  }
                }}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl mx-auto shadow-sm">
            <Bookmark className="mx-auto text-slate-350 dark:text-slate-650 mb-3" size={40} />
            <h3 className="font-display font-bold text-slate-800 dark:text-slate-205">No saved favorites</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              Click the bookmark icon on any travel story to save it here for quick access.
            </p>
          </div>
        )}

      </div>
    </div>
  );
};

export default Favorites;
