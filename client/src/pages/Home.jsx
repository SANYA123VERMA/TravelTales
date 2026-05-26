import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Compass, Search, Map, Globe, Shield, Star, Heart, ArrowRight } from 'lucide-react';
import TaleCard from '../components/TaleCard';

const Home = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [trendingTales, setTrendingTales] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch trending tales from backend
  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const response = await axios.get((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/tales/trending');
        setTrendingTales(response.data);
      } catch (error) {
        console.error('Error fetching trending tales:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrending();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate('/explore');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Hero Section */}
      <div className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background Visual Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: "url('https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1920&q=80')" 
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-slate-900/50 to-slate-950 dark:to-slate-950" />

        {/* Hero Content */}
        <div className="relative max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8 mt-12 animate-slide-up">
          <span className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-teal-500/20 text-teal-400 text-xs font-semibold uppercase tracking-wider mb-6 border border-teal-500/35 backdrop-blur-md">
            <Compass size={14} className="animate-spin-slow" />
            <span>Discover Your Next Adventure</span>
          </span>
          <h1 className="font-display font-extrabold text-4xl sm:text-6xl text-white tracking-tight leading-tight mb-6">
            Every Journey Has a Story.<br />
            <span className="bg-gradient-to-r from-teal-400 via-emerald-400 to-sky-400 bg-clip-text text-transparent">
              What's Yours?
            </span>
          </h1>
          <p className="text-slate-200 text-base sm:text-xl font-medium max-w-2xl mx-auto mb-10 leading-relaxed drop-shadow-sm">
            Join a global community of wanderers. Share your travel tales, pin your experiences on the interactive map, and discover hidden gems from around the world.
          </p>

          {/* Search bar wrapper */}
          <form 
            onSubmit={handleSearchSubmit}
            className="max-w-2xl mx-auto bg-white/95 dark:bg-slate-900/95 p-2 rounded-2xl shadow-2xl flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-2 border border-slate-100 dark:border-slate-800 backdrop-blur-md"
          >
            <div className="relative w-full flex items-center">
              <Search className="absolute left-4 text-slate-400" size={20} />
              <input
                type="text"
                placeholder="Search destinations, countries, stories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-transparent text-slate-800 dark:text-white rounded-xl focus:outline-none placeholder-slate-400 font-medium"
              />
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-bold bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-teal-500/20 transition-all duration-300 transform active:scale-95 flex items-center justify-center space-x-1.5"
            >
              <span>Explore</span>
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </div>

      {/* Statistics Section */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 z-25">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 p-8 sm:p-10 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center transition-colors duration-300">
          <div className="flex flex-col items-center">
            <span className="font-display font-extrabold text-4xl sm:text-5xl text-teal-600 dark:text-teal-400">12,000+</span>
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-2">Tales Shared</span>
          </div>
          <div className="flex flex-col items-center border-y sm:border-y-0 sm:border-x border-slate-100 dark:border-slate-800 py-6 sm:py-0">
            <span className="font-display font-extrabold text-4xl sm:text-5xl text-teal-600 dark:text-teal-400">4,500+</span>
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-2">Active Wanderers</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-display font-extrabold text-4xl sm:text-5xl text-teal-600 dark:text-teal-400">140+</span>
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-2">Countries Covered</span>
          </div>
        </div>
      </div>

      {/* Trending Tales Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12">
          <div>
            <h2 className="font-display font-black text-2xl sm:text-4xl text-slate-800 dark:text-white tracking-tight">
              Trending Travel Tales
            </h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium mt-2">
              Highly rated stories curated by our global community
            </p>
          </div>
          <Link
            to="/explore"
            className="group inline-flex items-center space-x-1.5 font-bold text-teal-600 dark:text-teal-400 hover:text-teal-700 mt-4 sm:mt-0"
          >
            <span>View All Stories</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white dark:bg-slate-900 rounded-2xl h-96 animate-pulse border border-slate-100 dark:border-slate-800" />
            ))}
          </div>
        ) : trendingTales.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {trendingTales.map((tale) => (
              <TaleCard
                key={tale.id}
                tale={tale}
                onLikeToggle={(id, liked, count) => {
                  setTrendingTales(prev => prev.map(t => t.id === id ? { ...t, likes: liked ? [{userId: 'user'}] : [], _count: { ...t._count, likes: count } } : t));
                }}
                onFavoriteToggle={(id, favorited) => {
                  setTrendingTales(prev => prev.map(t => t.id === id ? { ...t, favorites: favorited ? [{userId: 'user'}] : [] } : t));
                }}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            <Map className="mx-auto text-slate-400 dark:text-slate-600 mb-4" size={40} />
            <p className="text-slate-500 dark:text-slate-400 font-medium">No stories shared yet. Be the first one!</p>
            <Link 
              to="/create" 
              className="mt-4 inline-flex px-5 py-2.5 bg-teal-500 text-white rounded-xl text-sm font-semibold hover:bg-teal-600 shadow"
            >
              Share Your First Tale
            </Link>
          </div>
        )}
      </section>

      {/* Platform Features Section */}
      <section className="bg-white dark:bg-slate-900/50 border-y border-slate-200/50 dark:border-slate-900/80 py-20 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display font-black text-2xl sm:text-4xl text-slate-800 dark:text-white tracking-tight mb-4">
            Designed For The Modern Traveler
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium max-w-xl mx-auto mb-16">
            Travel Tales combines maps, media, and community interactions into one single cloud-native hub.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {/* Feature 1 */}
            <div className="flex flex-col items-center p-6 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="w-12 h-12 bg-teal-100 dark:bg-teal-950/60 rounded-xl text-teal-600 dark:text-teal-400 flex items-center justify-center mb-6 shadow-md">
                <Map size={24} />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-200 mb-3">Interactive Pin Mapping</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Pin your travel stories exactly where they happened. Let others navigate the world through your geo-tagged memories.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="flex flex-col items-center p-6 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="w-12 h-12 bg-teal-100 dark:bg-teal-950/60 rounded-xl text-teal-600 dark:text-teal-400 flex items-center justify-center mb-6 shadow-md">
                <Globe size={24} />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-200 mb-3">AI Travel Assistant</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Generate catchy Instagram captions and summary articles for your trips instantly using Gemini-powered AI algorithms.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="flex flex-col items-center p-6 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="w-12 h-12 bg-teal-100 dark:bg-teal-950/60 rounded-xl text-teal-600 dark:text-teal-400 flex items-center justify-center mb-6 shadow-md">
                <Star size={24} />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-200 mb-3">Local Weather Insight</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Get context weather metrics for shared posts to help travelers understand local climates before booking their flights.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
