import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  User as UserIcon, 
  Map, 
  Heart, 
  FileText, 
  Grid, 
  Bookmark, 
  PlusCircle, 
  Camera, 
  Edit3,
  Calendar,
  MapPin,
  Award,
  Users,
  TrendingUp,
  Compass,
  DollarSign
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import TaleCard from '../components/TaleCard';

// Fix Leaflet marker icons issue in Vite builds
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIconRetina from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIconRetina,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom multi-marker map showing user's story geolocations
const FootprintMap = ({ markers }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerGroupRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
        center: [20, 0],
        zoom: 1.5,
        zoomControl: true,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(mapRef.current);

      markerGroupRef.current = L.featureGroup().addTo(mapRef.current);
    }

    // Clear old markers
    if (markerGroupRef.current) {
      markerGroupRef.current.clearLayers();
    }

    // Add markers
    if (markers && markers.length > 0) {
      markers.forEach(m => {
        L.marker([m.lat, m.lng])
          .bindPopup(`<div class="p-1">
            <h5 class="font-bold text-slate-800 text-xs">${m.title}</h5>
            <p class="text-[10px] text-teal-600 font-semibold mt-0.5">${m.location}</p>
          </div>`)
          .addTo(markerGroupRef.current);
      });

      try {
        mapRef.current.fitBounds(markerGroupRef.current.getBounds(), { padding: [30, 30] });
      } catch (e) {
        // ignore bounds issues for single marker
      }
    }

    return () => {
      // Cleanup happens on unmount
    };
  }, [markers]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner">
      <div 
        ref={mapContainerRef} 
        style={{ height: '220px', width: '100%' }}
        className="outline-none z-10"
      />
    </div>
  );
};

const Profile = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, updateUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  
  // Tabs: 'stories' or 'favorites'
  const [activeTab, setActiveTab] = useState('stories');

  // Edit Bio state
  const [isEditing, setIsEditing] = useState(false);
  const [editBio, setEditBio] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);

  // Map markers state
  const [mapMarkers, setMapMarkers] = useState([]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const currentUserIdParam = currentUser ? `?currentUserId=${currentUser.id}` : '';
      const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/users/${username}${currentUserIdParam}`);
      setProfile(response.data);
      setEditBio(response.data.bio || '');
      
      if (currentUser && currentUser.username === username) {
        fetchFavorites();
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFavorites = async () => {
    setFavoritesLoading(true);
    try {
      const response = await axios.get((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/users/profile/favorites');
      setFavorites(response.data);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setFavoritesLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [username, currentUser]);

  // Geocode user stories to display on the footprint map
  useEffect(() => {
    if (!profile || !profile.tales || profile.tales.length === 0) {
      setMapMarkers([]);
      return;
    }
    
    let active = true;
    const geocodeTales = async () => {
      const geocodedMarkers = [];
      const talesToGeocode = profile.tales.slice(0, 10); // Limit to top 10 to avoid API spam
      
      for (const t of talesToGeocode) {
        if (!active) return;
        const query = `${t.location}, ${t.country}`;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`);
          const data = await res.json();
          if (active && data && data.length > 0) {
            geocodedMarkers.push({
              id: t.id,
              title: t.title,
              location: query,
              lat: parseFloat(data[0].lat),
              lng: parseFloat(data[0].lon)
            });
          }
        } catch (err) {
          console.error('Failed to geocode location:', query, err);
        }
        // Polite delay
        await new Promise(resolve => setTimeout(resolve, 300));
      }
      if (active) {
        setMapMarkers(geocodedMarkers);
      }
    };

    geocodeTales();
    return () => {
      active = false;
    };
  }, [profile]);

  const handleUpdateBio = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);
    try {
      const response = await axios.put(
        (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/users/profile',
        { bio: editBio }
      );
      updateUser({ bio: response.data.bio });
      setProfile(prev => ({ ...prev, bio: response.data.bio }));
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating bio:', error);
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setFollowLoading(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/users/${profile.id}/follow`);
      setProfile(prev => ({
        ...prev,
        isFollowing: response.data.isFollowing,
        stats: {
          ...prev.stats,
          followersCount: response.data.followersCount,
          followingCount: response.data.followingCount
        }
      }));
    } catch (error) {
      console.error('Error toggling follow:', error);
    } finally {
      setFollowLoading(false);
    }
  };

  // Aggregate expenses for the budget analytics widget
  const getExpensesStats = () => {
    const totals = { hotel: 0, transport: 0, food: 0, activities: 0 };
    if (!profile || !profile.tales) return totals;

    profile.tales.forEach(tale => {
      try {
        const exp = JSON.parse(tale.expenses || '{}');
        totals.hotel += parseFloat(exp.hotel) || 0;
        totals.transport += parseFloat(exp.transport) || 0;
        totals.food += parseFloat(exp.food) || 0;
        totals.activities += parseFloat(exp.activities) || 0;
      } catch (e) {
        // ignore
      }
    });

    const sum = totals.hotel + totals.transport + totals.food + totals.activities;
    return { totals, sum };
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Fetching wanderer profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 pt-24 text-center">
        <div className="max-w-md p-6 bg-white rounded-2xl shadow">
          <h2 className="font-bold text-slate-800 text-lg animate-pulse">Profile Not Found</h2>
          <p className="text-slate-500 text-sm mt-2">The user you are trying to view does not exist on this platform.</p>
          <button onClick={() => navigate('/')} className="mt-4 px-4 py-2 bg-teal-500 text-white rounded-xl text-sm font-semibold">
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser && currentUser.username === username;
  const parsedBadges = JSON.parse(profile.badges || '[]');
  const budgetStats = getExpensesStats();

  // Badges metadata mapping
  const badgeMeta = {
    "Solo Traveler": { icon: "🎒", desc: "Shared a journey categorized as Solo trip" },
    "Beach Lover": { icon: "🏖️", desc: "Shared a scenic coastal or beach getaway" },
    "Mountain Explorer": { icon: "🏔️", desc: "Conquered mountains or hills stories" },
    "World Wanderer": { icon: "🌍", desc: "Wandered across 3 or more countries" },
    "Adventure Master": { icon: "🧗", desc: "Published 3 or more adventure-filled tales" }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-16 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner Card */}
        <div className="relative bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-center md:items-start text-center md:text-left space-y-6 md:space-y-0 md:space-x-8 mb-8 transition-colors duration-300">
          
          {/* Profile Picture */}
          <div className="relative flex-shrink-0">
            <img
              src={profile.profileImage ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${profile.profileImage}` : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
              alt={profile.username}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-4 border-teal-500/20 shadow-md"
            />
            {isOwnProfile && (
              <button 
                onClick={() => navigate('/settings')}
                className="absolute bottom-0 right-0 p-2 bg-teal-500 text-white rounded-full hover:bg-teal-650 shadow shadow-teal-500/20 transition-all border-2 border-white dark:border-slate-900"
                title="Manage profile photos in Settings"
              >
                <Camera size={14} />
              </button>
            )}
          </div>

          {/* User Bio & Details */}
          <div className="flex-grow space-y-3 max-w-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center justify-center md:justify-start space-x-2">
                  <h1 className="font-display font-black text-2xl text-slate-800 dark:text-white">
                    {profile.username}
                  </h1>
                  {parsedBadges.length > 0 && (
                    <span className="bg-teal-500/10 text-teal-600 dark:text-teal-400 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-1">
                      <Award size={10} />
                      <span>Explorer</span>
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 flex items-center justify-center md:justify-start space-x-1 mt-1">
                  <Calendar size={12} />
                  <span>Joined {new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                </span>
              </div>

              {/* Follow Button */}
              {!isOwnProfile && (
                <button
                  onClick={handleFollowToggle}
                  disabled={followLoading}
                  className={`px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center space-x-1 ${
                    profile.isFollowing
                      ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200'
                      : 'bg-teal-500 text-white hover:bg-teal-600'
                  }`}
                >
                  <Users size={12} />
                  <span>{profile.isFollowing ? 'Following' : 'Follow'}</span>
                </button>
              )}
            </div>

            {/* Editable Bio Box */}
            {isEditing ? (
              <form onSubmit={handleUpdateBio} className="space-y-3">
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Share details about your travel journeys..."
                  className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-teal-500 text-xs font-semibold"
                  rows="3"
                />
                <div className="flex space-x-2">
                  <button
                    type="submit"
                    disabled={updateLoading}
                    className="px-3.5 py-2 bg-teal-500 text-white rounded-xl text-xs font-bold shadow hover:bg-teal-600 disabled:opacity-50"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold hover:bg-slate-50 dark:text-white"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed font-semibold italic">
                  "{profile.bio || 'This traveler has not written a bio yet.'}"
                </p>
                {isOwnProfile && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="mt-2 text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center space-x-1"
                  >
                    <Edit3 size={12} />
                    <span>Edit Bio</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* User Travel Statistics */}
          <div className="flex space-x-5 sm:space-x-6 justify-center bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 self-center">
            <div className="text-center">
              <span className="font-display font-extrabold text-lg sm:text-xl text-slate-800 dark:text-white">{profile.stats.talesCount}</span>
              <p className="text-[9px] font-bold text-slate-500 uppercase mt-0.5 tracking-wider">Stories</p>
            </div>
            <div className="text-center border-l border-slate-200 dark:border-slate-800 pl-4 sm:pl-5">
              <span className="font-display font-extrabold text-lg sm:text-xl text-slate-800 dark:text-white">{profile.stats.likesReceived}</span>
              <p className="text-[9px] font-bold text-slate-500 uppercase mt-0.5 tracking-wider">Likes</p>
            </div>
            <div className="text-center border-l border-slate-200 dark:border-slate-800 pl-4 sm:pl-5">
              <span className="font-display font-extrabold text-lg sm:text-xl text-slate-800 dark:text-white">{profile.stats.followersCount}</span>
              <p className="text-[9px] font-bold text-slate-500 uppercase mt-0.5 tracking-wider">Followers</p>
            </div>
            <div className="text-center border-l border-slate-200 dark:border-slate-800 pl-4 sm:pl-5">
              <span className="font-display font-extrabold text-lg sm:text-xl text-slate-800 dark:text-white">{profile.stats.followingCount}</span>
              <p className="text-[9px] font-bold text-slate-500 uppercase mt-0.5 tracking-wider">Following</p>
            </div>
          </div>

        </div>

        {/* 2-Column Responsive Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left Main Column: Stories Tabs */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Tab Selection */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 space-x-6">
              <button
                onClick={() => setActiveTab('stories')}
                className={`pb-4 px-1 text-sm font-bold border-b-2 transition-all flex items-center space-x-2 ${
                  activeTab === 'stories'
                    ? 'border-teal-500 text-teal-600 dark:text-teal-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Grid size={16} />
                <span>Stories ({profile.tales.length})</span>
              </button>
              {isOwnProfile && (
                <button
                  onClick={() => setActiveTab('favorites')}
                  className={`pb-4 px-1 text-sm font-bold border-b-2 transition-all flex items-center space-x-2 ${
                    activeTab === 'favorites'
                      ? 'border-teal-500 text-teal-600 dark:text-teal-400'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Bookmark size={16} />
                  <span>Favorites ({favorites.length})</span>
                </button>
              )}
            </div>

            {/* Tab Panels */}
            {activeTab === 'stories' ? (
              <>
                {profile.tales.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {profile.tales.map((tale) => (
                      <TaleCard
                        key={tale.id}
                        tale={tale}
                        onLikeToggle={(id, liked, count) => {
                          setProfile(prev => ({
                            ...prev,
                            tales: prev.tales.map(t => t.id === id ? { ...t, likes: liked ? [{userId: 'user'}] : [], _count: { ...t._count, likes: count } } : t)
                          }));
                        }}
                        onFavoriteToggle={(id, favorited) => {
                          setProfile(prev => ({
                            ...prev,
                            tales: prev.tales.map(t => t.id === id ? { ...t, favorites: favorited ? [{userId: 'user'}] : [] } : t)
                          }));
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-white dark:bg-slate-900 border border-dashed rounded-3xl p-6">
                    <FileText className="mx-auto text-slate-400 mb-3" size={40} />
                    <h3 className="font-bold text-slate-700 dark:text-slate-350 font-sans">No Stories Published</h3>
                    {isOwnProfile && (
                      <button onClick={() => navigate('/create')} className="mt-4 px-5 py-2.5 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 mx-auto shadow cursor-pointer">
                        <PlusCircle size={14} />
                        <span>Create Your First Tale</span>
                      </button>
                    )}
                  </div>
                )}
              </>
            ) : (
              /* Favorites Panel */
              <>
                {favoritesLoading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {[1, 2].map(n => (
                      <div key={n} className="bg-white dark:bg-slate-900 h-80 rounded-2xl animate-pulse" />
                    ))}
                  </div>
                ) : favorites.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {favorites.map((tale) => (
                      <TaleCard
                        key={tale.id}
                        tale={tale}
                        onLikeToggle={(id, liked, count) => {
                          setFavorites(prev => prev.map(t => t.id === id ? { ...t, likes: liked ? [{userId: 'user'}] : [], _count: { ...t._count, likes: count } } : t));
                        }}
                        onFavoriteToggle={(id, favorited) => {
                          if (!favorited) {
                            setFavorites(prev => prev.filter(t => t.id !== id));
                          }
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-white dark:bg-slate-900 border border-dashed rounded-3xl p-6">
                    <Bookmark className="mx-auto text-slate-400 mb-3" size={40} />
                    <h3 className="font-bold text-slate-700 dark:text-slate-350 font-sans">No Saved Favorites</h3>
                    <p className="text-slate-500 text-xs mt-1">Bookmark stories in the explore feed to save them here</p>
                  </div>
                )}
              </>
            )}

          </div>

          {/* Right Sidebar Column: Map, Badges, Budget */}
          <div className="space-y-6">
            
            {/* Travel footprint map */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
              <h3 className="font-display font-extrabold text-sm text-slate-800 dark:text-white flex items-center space-x-1.5">
                <Compass size={16} className="text-teal-500" />
                <span>Travel Footprint Map</span>
              </h3>
              <p className="text-[11px] text-slate-400 font-semibold leading-relaxed">
                Pins locations of your story geocoded coordinates globally.
              </p>
              
              {mapMarkers.length > 0 ? (
                <FootprintMap markers={mapMarkers} />
              ) : (
                <div className="p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center text-[10px] text-slate-450 font-bold uppercase">
                  Map has no travel points pinned yet.
                </div>
              )}
            </div>

            {/* Travel Badges display */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
              <h3 className="font-display font-extrabold text-sm text-slate-800 dark:text-white flex items-center space-x-1.5">
                <Award size={16} className="text-teal-500" />
                <span>Earned Explorer Badges</span>
              </h3>
              
              {parsedBadges.length > 0 ? (
                <div className="grid grid-cols-1 gap-3">
                  {parsedBadges.map((badge, idx) => {
                    const meta = badgeMeta[badge] || { icon: "🏆", desc: "Special Explorer Badge unlocked" };
                    return (
                      <div 
                        key={idx} 
                        className="group relative flex items-center space-x-3 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl hover:border-teal-500/30 transition-all cursor-help"
                      >
                        <span className="text-2xl">{meta.icon}</span>
                        <div>
                          <h4 className="text-xs font-bold text-slate-850 dark:text-white">{badge}</h4>
                          <p className="text-[10px] text-slate-400 mt-0.5">{meta.desc}</p>
                        </div>
                        
                        {/* Hover Tooltip card */}
                        <div className="absolute left-1/2 bottom-full mb-2 -translate-x-1/2 w-48 p-2.5 bg-slate-900 dark:bg-slate-950 text-white rounded-xl text-[10px] leading-relaxed shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 text-center border border-slate-800 font-semibold">
                          🏆 {badge} Badge unlocked!
                          <div className="text-slate-400 mt-1">{meta.desc}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center text-[10px] text-slate-450 font-bold uppercase">
                  No explorer badges unlocked yet.
                </div>
              )}
            </div>

            {/* Travel Budget Analytics breakdown */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
              <h3 className="font-display font-extrabold text-sm text-slate-800 dark:text-white flex items-center space-x-1.5">
                <DollarSign size={16} className="text-teal-500" />
                <span>Aggregated Travel Expenses</span>
              </h3>
              
              {budgetStats.sum > 0 ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-baseline">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Total Logged Expense</span>
                    <span className="text-lg font-black text-slate-800 dark:text-white">${budgetStats.sum.toLocaleString()}</span>
                  </div>
                  
                  {/* SVG progress bars for budget breakdown */}
                  <div className="space-y-3.5 pt-1">
                    {[
                      { key: 'hotel', label: '🏨 Hotel / Stay', color: 'bg-indigo-500' },
                      { key: 'transport', label: '✈️ Transport', color: 'bg-sky-500' },
                      { key: 'food', label: '🍲 Food & Dining', color: 'bg-emerald-500' },
                      { key: 'activities', label: '🎟️ Activities', color: 'bg-amber-500' }
                    ].map((item) => {
                      const amount = budgetStats.totals[item.key] || 0;
                      const percent = budgetStats.sum > 0 ? (amount / budgetStats.sum) * 100 : 0;
                      return (
                        <div key={item.key} className="space-y-1">
                          <div className="flex justify-between text-[10px] font-bold">
                            <span className="text-slate-500 dark:text-slate-400">{item.label}</span>
                            <span className="text-slate-800 dark:text-slate-200">${amount.toLocaleString()} ({percent.toFixed(0)}%)</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-950 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className={`h-full ${item.color} rounded-full transition-all duration-500`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center text-[10px] text-slate-455 font-bold uppercase">
                  No expense records found.
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default Profile;
