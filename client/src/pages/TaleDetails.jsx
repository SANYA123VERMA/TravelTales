import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  MapPin, 
  Calendar, 
  Heart, 
  MessageSquare, 
  Bookmark, 
  Trash2, 
  CloudSun, 
  Send, 
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Wind,
  Droplets,
  DollarSign,
  Tv,
  Compass
} from 'lucide-react';
import LeafletMap from '../components/LeafletMap';

const TaleDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [tale, setTale] = useState(null);
  const [loading, setLoading] = useState(true);
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  
  // Comments state
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]);
  
  // Carousel state
  const [currentImageIdx, setCurrentImageIdx] = useState(0);

  const fetchTale = async () => {
    try {
      setLoading(true);
      // Pass logged in userId if any to verify isLiked/isFavorited
      const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/tales/${id}`, {
        params: user ? { userId: user.id } : {},
      });
      setTale(response.data);
      setComments(response.data.comments || []);
      
      // Fetch weather based on the city/location name
      fetchWeather(response.data.location);
    } catch (error) {
      console.error('Error fetching tale details:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeather = async (locName) => {
    setWeatherLoading(true);
    try {
      const response = await axios.get((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/weather', {
        params: { location: locName },
      });
      setWeather(response.data);
    } catch (err) {
      console.error('Error fetching weather:', err);
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    fetchTale();
  }, [id, user]);

  const handleLike = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/tales/${id}/like`);
      setTale(prev => ({
        ...prev,
        isLiked: response.data.liked,
        _count: {
          ...prev._count,
          likes: response.data.likesCount,
        }
      }));
    } catch (err) {
      console.error('Error toggling like:', err);
    }
  };

  const handleFavorite = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/tales/${id}/favorite`);
      setTale(prev => ({
        ...prev,
        isFavorited: response.data.favorited,
      }));
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/tales/${id}/comment`, {
        comment: commentText,
      });
      setComments(prev => [response.data, ...prev]);
      setCommentText('');
      setTale(prev => ({
        ...prev,
        _count: {
          ...prev._count,
          comments: prev._count.comments + 1
        }
      }));
    } catch (error) {
      console.error('Error posting comment:', error);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete comment permanently?')) return;
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/comments/${commentId}`);
      setComments(prev => prev.filter(c => c.id !== commentId));
      setTale(prev => ({
        ...prev,
        _count: {
          ...prev._count,
          comments: Math.max(prev._count.comments - 1, 0)
        }
      }));
    } catch (err) {
      console.error('Error deleting comment:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Retrieving travel story details...</p>
        </div>
      </div>
    );
  }

  if (!tale) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 pt-24 text-center">
        <div className="max-w-md p-6 bg-white rounded-2xl shadow">
          <h2 className="font-bold text-slate-800 text-lg">Story Not Found</h2>
          <p className="text-slate-500 text-sm mt-2">The travel tale you are trying to view does not exist or has been deleted.</p>
          <button onClick={() => navigate('/explore')} className="mt-4 px-4 py-2 bg-teal-500 text-white rounded-xl text-sm font-semibold">
            Back to Explore
          </button>
        </div>
      </div>
    );
  }

  // Parse images JSON array
  let images = [];
  try {
    images = JSON.parse(tale.images);
  } catch (e) {
    images = [tale.images];
  }

  let parsedItinerary = [];
  try {
    parsedItinerary = JSON.parse(tale.itinerary || '[]');
  } catch (e) {
    parsedItinerary = [];
  }

  let parsedExpenses = { hotel: 0, transport: 0, food: 0, activities: 0 };
  let totalExpenses = 0;
  try {
    parsedExpenses = JSON.parse(tale.expenses || '{"hotel":0,"transport":0,"food":0,"activities":0}');
    totalExpenses = (parseFloat(parsedExpenses.hotel) || 0) + 
                    (parseFloat(parsedExpenses.transport) || 0) + 
                    (parseFloat(parsedExpenses.food) || 0) + 
                    (parseFloat(parsedExpenses.activities) || 0);
  } catch (e) {
    parsedExpenses = { hotel: 0, transport: 0, food: 0, activities: 0 };
  }

  let parsedVideos = [];
  try {
    parsedVideos = JSON.parse(tale.videos || '[]');
  } catch (e) {
    parsedVideos = [];
  }

  const getYoutubeEmbedUrl = (url) => {
    if (!url) return null;
    let videoId = '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
      videoId = match[2];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return null;
  };

  const getImageUrl = (imgUrl) => {
    if (!imgUrl) return 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80';
    if (imgUrl.startsWith('http')) return imgUrl;
    return `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${imgUrl}`;
  };

  const handleNextImage = () => {
    setCurrentImageIdx((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handlePrevImage = () => {
    setCurrentImageIdx((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const formattedDate = new Date(tale.travelDate).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20 transition-colors duration-300">
      
      {/* Back link */}
      <div className="max-w-6xl mx-auto px-4 pt-24 pb-4">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center space-x-1 text-sm font-bold text-slate-500 hover:text-teal-500 dark:text-slate-400 transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
      </div>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Photo carousel and Story details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Photos Carousel Banner */}
          <div className="relative h-[320px] sm:h-[420px] rounded-3xl overflow-hidden shadow-md group">
            {images.length > 0 ? (
              <img
                src={getImageUrl(images[currentImageIdx])}
                alt={tale.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                No image uploaded
              </div>
            )}

            {/* Slider arrows */}
            {images.length > 1 && (
              <>
                <button
                  onClick={handlePrevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white dark:bg-slate-800/80 text-slate-800 dark:text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={handleNextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white dark:bg-slate-800/80 text-slate-800 dark:text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ChevronRight size={20} />
                </button>
                {/* Thumbnails list indicators */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
                  {images.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentImageIdx(idx)}
                      className={`w-2.5 h-2.5 rounded-full transition-all ${
                        idx === currentImageIdx ? 'bg-teal-500 w-5' : 'bg-white/60'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}

            {/* Category tag */}
            <span className="absolute top-6 left-6 px-4 py-2 bg-slate-900/60 dark:bg-slate-800/70 text-xs font-bold text-white backdrop-blur-md rounded-full shadow tracking-wider uppercase">
              {tale.category}
            </span>
          </div>

          {/* Story Content Block */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6 transition-colors duration-300">
            
            {/* Location & Date */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="flex items-center space-x-1 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 rounded-full border border-slate-100 dark:border-slate-800">
                <MapPin size={12} className="text-teal-500" />
                <span className="text-slate-700 dark:text-slate-300">{tale.location}, {tale.country}</span>
              </span>
              <span className="flex items-center space-x-1 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 rounded-full border border-slate-100 dark:border-slate-800">
                <Calendar size={12} className="text-teal-500" />
                <span>{formattedDate}</span>
              </span>
            </div>

            {/* Title */}
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-800 dark:text-white leading-tight">
              {tale.title}
            </h1>

            {/* Description Text */}
            <div className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line space-y-4 font-medium font-sans mb-6">
              {tale.description}
            </div>

            {/* Itinerary Roadmap */}
            {parsedItinerary.length > 0 && (
              <div className="border-t border-slate-100 dark:border-slate-800 pt-6 mt-6 space-y-4">
                <h3 className="font-display font-extrabold text-sm text-slate-800 dark:text-white flex items-center space-x-1.5">
                  <Compass size={16} className="text-teal-500" />
                  <span>Day-by-Day Journey Roadmap</span>
                </h3>
                
                <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800 space-y-6 ml-3">
                  {parsedItinerary.map((day, idx) => (
                    <div key={idx} className="relative">
                      {/* Timeline dot */}
                      <span className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full bg-teal-500 border-4 border-white dark:border-slate-900 shadow-sm animate-pulse" />
                      
                      <div>
                        <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider">Day {day.day}</span>
                        <h4 className="text-xs font-bold text-slate-850 dark:text-white mt-0.5">{day.location}</h4>
                        <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 leading-relaxed font-semibold">{day.activities}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Travel Budget & Expenses Tracker */}
            {totalExpenses > 0 && (
              <div className="border-t border-slate-100 dark:border-slate-800 pt-6 mt-6 space-y-4">
                <h3 className="font-display font-extrabold text-sm text-slate-800 dark:text-white flex items-center space-x-1.5">
                  <DollarSign size={16} className="text-teal-500" />
                  <span>Travel Budget & Expenses Breakdown</span>
                </h3>
                
                <div className="bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-baseline">
                    <span className="text-[10px] font-bold text-slate-405 uppercase">Total Logged Expense</span>
                    <span className="text-md font-black text-slate-800 dark:text-white">${totalExpenses.toLocaleString()}</span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { key: 'hotel', label: '🏨 Hotel / Stay', color: 'bg-indigo-500' },
                      { key: 'transport', label: '✈️ Transport', color: 'bg-sky-500' },
                      { key: 'food', label: '🍲 Food & Dining', color: 'bg-emerald-500' },
                      { key: 'activities', label: '🎟️ Activities', color: 'bg-amber-500' }
                    ].map((item) => {
                      const val = parsedExpenses[item.key] || 0;
                      const pct = totalExpenses > 0 ? (val / totalExpenses) * 100 : 0;
                      return (
                        <div key={item.key} className="space-y-1">
                          <div className="flex justify-between text-[10px] font-bold">
                            <span className="text-slate-500 dark:text-slate-400">{item.label}</span>
                            <span className="text-slate-800 dark:text-slate-200">${val.toLocaleString()} ({pct.toFixed(0)}%)</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className={`h-full ${item.color} rounded-full transition-all duration-500`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Video Players */}
            {parsedVideos.length > 0 && (
              <div className="border-t border-slate-100 dark:border-slate-800 pt-6 mt-6 space-y-4">
                <h3 className="font-display font-extrabold text-sm text-slate-800 dark:text-white flex items-center space-x-1.5">
                  <Tv size={16} className="text-teal-500" />
                  <span>Travel Videos & Clips</span>
                </h3>
                
                <div className="grid grid-cols-1 gap-4">
                  {parsedVideos.map((video, idx) => {
                    const embedUrl = getYoutubeEmbedUrl(video);
                    if (embedUrl) {
                      return (
                        <div key={idx} className="relative w-full aspect-video rounded-2xl overflow-hidden border shadow-sm">
                          <iframe
                            src={embedUrl}
                            title={`Travel video embed ${idx + 1}`}
                            className="absolute inset-0 w-full h-full"
                            allowFullScreen
                          />
                        </div>
                      );
                    } else {
                      return (
                        <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 border rounded-2xl">
                          <div className="flex items-center space-x-2.5">
                            <Tv size={16} className="text-teal-500 animate-pulse" />
                            <span className="text-xs font-semibold text-slate-650 dark:text-slate-350 truncate max-w-xs">{video}</span>
                          </div>
                          <a 
                            href={video} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="px-3.5 py-1.5 bg-teal-505 text-white rounded-lg text-[10px] font-bold hover:bg-teal-600 transition-colors shadow-sm"
                          >
                            Watch Video
                          </a>
                        </div>
                      );
                    }
                  })}
                </div>
              </div>
            )}

            {/* Social controls bar */}
            <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-6 mt-6">
              <div className="flex space-x-3">
                {/* Like */}
                <button
                  onClick={handleLike}
                  className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all border ${
                    tale.isLiked
                      ? 'bg-rose-500/10 border-rose-200 dark:border-rose-900/40 text-rose-600'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-rose-500 hover:border-rose-300'
                  }`}
                >
                  <Heart size={16} className={tale.isLiked ? 'fill-current animate-pulse' : ''} />
                  <span>{tale._count?.likes ?? 0} Likes</span>
                </button>

                {/* Favorite */}
                <button
                  onClick={handleFavorite}
                  className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all border ${
                    tale.isFavorited
                      ? 'bg-amber-500/10 border-amber-200 dark:border-amber-900/40 text-amber-600'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-amber-500 hover:border-amber-300'
                  }`}
                >
                  <Bookmark size={16} className={tale.isFavorited ? 'fill-current' : ''} />
                  <span>{tale.isFavorited ? 'Favorited' : 'Favorite'}</span>
                </button>
              </div>

              {/* Total Comments label */}
              <div className="flex items-center space-x-1.5 text-xs text-slate-500 font-bold uppercase tracking-wider">
                <MessageSquare size={16} className="text-teal-500" />
                <span>{comments.length} Comments</span>
              </div>
            </div>

          </div>

          {/* Comments System Section */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6 transition-colors duration-300">
            <h3 className="font-display font-bold text-slate-800 dark:text-white text-md">Discussion</h3>

            {/* Comment Form */}
            {user ? (
              <form onSubmit={handlePostComment} className="flex space-x-3 items-start">
                <img
                  src={user.profileImage ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${user.profileImage}` : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                  alt={user.username}
                  className="w-9 h-9 rounded-full object-cover border"
                />
                <div className="relative flex-grow">
                  <input
                    type="text"
                    placeholder="Write a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="w-full pl-4 pr-12 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:border-teal-500 text-slate-800 dark:text-white text-sm font-medium transition-colors"
                  />
                  <button type="submit" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-500">
                    <Send size={16} />
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-4 bg-slate-50 dark:bg-slate-955 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 font-semibold">
                Please <Link to="/login" className="text-teal-500 hover:underline font-bold">log in</Link> to join the discussion.
              </div>
            )}

            {/* Comments List */}
            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              {comments.length > 0 ? (
                comments.map((comment) => (
                  <div key={comment.id} className="flex space-x-3 items-start group">
                    <img
                      src={comment.user?.profileImage ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${comment.user.profileImage}` : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                      alt={comment.user?.username}
                      className="w-8 h-8 rounded-full object-cover border"
                    />
                    <div className="flex-grow bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-200/50 dark:border-slate-800 relative">
                      <div className="flex items-center justify-between mb-1">
                        <Link to={`/profile/${comment.user?.username}`} className="text-xs font-bold text-slate-800 dark:text-slate-200 hover:underline">
                          {comment.user?.username}
                        </Link>
                        <span className="text-[10px] text-slate-400">
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 text-xs font-semibold leading-relaxed">
                        {comment.comment}
                      </p>

                      {/* Delete comment */}
                      {user && (user.id === comment.userId) && (
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="absolute right-3.5 bottom-2.5 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Delete comment"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-500 text-xs text-center font-medium py-4">No comments shared. Share yours above!</p>
              )}
            </div>

          </div>

        </div>

        {/* Right Side: Leaflet Map Pin & Weather Widget */}
        <div className="space-y-6">
          
          {/* Weather Box Widget */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm transition-colors duration-300">
            <h3 className="font-display font-bold text-slate-800 dark:text-white text-sm mb-4">Location Weather</h3>
            
            {weatherLoading ? (
              <div className="flex justify-center py-6">
                <div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : weather ? (
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
                    {weather.temp}°C
                  </span>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 capitalize mt-1 flex items-center space-x-1">
                    <CloudSun size={12} className="text-teal-500" />
                    <span>{weather.description}</span>
                  </p>
                  
                  {/* Stats columns */}
                  <div className="flex items-center space-x-4 mt-4 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    <span className="flex items-center space-x-1">
                      <Droplets size={12} className="text-sky-500" />
                      <span>{weather.humidity}% Hum</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Wind size={12} className="text-teal-500" />
                      <span>{weather.wind_speed} m/s</span>
                    </span>
                  </div>
                </div>

                {/* Condition weather icon */}
                <div className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                  <img
                    src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
                    alt="Weather condition"
                    className="w-14 h-14 object-contain filter dark:brightness-90"
                    onError={(e) => {
                      e.target.style.display = 'none'; // Hide if icon fails
                    }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 font-medium">Weather insights not available</p>
            )}
          </div>

          {/* Leaflet Map pin destination */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm transition-colors duration-300">
            <h3 className="font-display font-bold text-slate-800 dark:text-white text-sm mb-3">Destination Pin</h3>
            <LeafletMap
              locationName={`${tale.location}, ${tale.country}`}
              interactive={false}
              height="280px"
            />
          </div>

          {/* Author info box */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm transition-colors duration-300 flex items-center space-x-4">
            <img
              src={tale.user?.profileImage ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${tale.user.profileImage}` : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
              alt={tale.user?.username}
              className="w-12 h-12 rounded-full object-cover border border-slate-200 shadow-sm"
            />
            <div className="text-left">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider block">Wanderer</span>
              <Link to={`/profile/${tale.user?.username}`} className="font-display font-bold text-slate-800 dark:text-slate-200 text-sm hover:text-teal-500 dark:hover:text-teal-400 hover:underline">
                {tale.user?.username}
              </Link>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5 line-clamp-1 italic font-medium">
                "{tale.user?.bio || 'Chasing dreams and sunsets...'}"
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default TaleDetails;
