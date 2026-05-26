import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { Trophy, Award, MapPin, Eye, Heart, Globe, Star, Sparkles } from 'lucide-react';

const Leaderboard = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await axios.get((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/users/profile/leaderboard');
        setUsers(response.data);
      } catch (err) {
        console.error('Error fetching leaderboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  const getRankStyle = (index) => {
    switch (index) {
      case 0:
        return {
          bg: 'bg-gradient-to-br from-yellow-50 to-amber-100 dark:from-yellow-950/20 dark:to-amber-900/10',
          border: 'border-yellow-250 dark:border-yellow-800/40',
          text: 'text-yellow-600 dark:text-yellow-400',
          emblem: '👑 Gold Explorer',
        };
      case 1:
        return {
          bg: 'bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900/40 dark:to-slate-800/20',
          border: 'border-slate-200 dark:border-slate-850',
          text: 'text-slate-500 dark:text-slate-400',
          emblem: '🥈 Silver Wanderer',
        };
      case 2:
        return {
          bg: 'bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/10 dark:to-amber-900/5',
          border: 'border-amber-200/60 dark:border-amber-900/20',
          text: 'text-amber-700 dark:text-amber-500',
          emblem: '🥉 Bronze Nomad',
        };
      default:
        return {
          bg: 'bg-white dark:bg-slate-900',
          border: 'border-slate-100 dark:border-slate-850',
          text: 'text-slate-400 dark:text-slate-500',
          emblem: '',
        };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-16 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-yellow-500/10 dark:bg-yellow-500/20 text-yellow-650 dark:text-yellow-400 text-xs font-semibold uppercase tracking-wider mb-4 border border-yellow-500/20">
            <Trophy size={14} className="animate-bounce" />
            <span>Top Wanderers</span>
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-slate-800 dark:text-white tracking-tight">
            Travel Leaderboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base mt-2 font-medium">
            Explore the ranking of our community's top travelers based on stories shared, countries visited, and likes received.
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-24 bg-white dark:bg-slate-900 rounded-3xl animate-pulse border border-slate-100 dark:border-slate-800" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 border rounded-3xl">
            <Award className="mx-auto text-slate-300 dark:text-slate-700 mb-4" size={48} />
            <p className="text-slate-500 dark:text-slate-400 font-semibold">No travelers registered yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Top 3 Podium Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {users.slice(0, 3).map((user, idx) => {
                const style = getRankStyle(idx);
                return (
                  <div 
                    key={user.id}
                    onClick={() => navigate(`/profile/${user.username}`)}
                    className={`cursor-pointer border ${style.border} ${style.bg} rounded-3xl p-6 shadow-sm hover:shadow-md hover:scale-[1.02] transition-all flex flex-col items-center text-center relative overflow-hidden group`}
                  >
                    {/* Podium Rank badge */}
                    <div className="absolute top-4 right-4 text-xs font-black uppercase tracking-wider px-2 py-0.5 bg-white/70 dark:bg-slate-900/80 rounded-md backdrop-blur-sm shadow-sm border border-slate-150/40 dark:border-slate-800/40">
                      #{idx + 1}
                    </div>

                    <img
                      src={user.profileImage ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${user.profileImage}` : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                      alt={user.username}
                      className="w-16 h-16 rounded-full object-cover border-4 border-white dark:border-slate-900 shadow-md group-hover:scale-105 transition-transform"
                    />

                    <h3 className="font-display font-black text-lg text-slate-850 dark:text-white mt-4">
                      {user.username}
                    </h3>
                    <span className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 mt-0.5">
                      {style.emblem}
                    </span>

                    <p className="text-slate-550 dark:text-slate-400 text-xs mt-3 leading-relaxed line-clamp-2 max-w-[200px]">
                      {user.bio || 'Wandering the planet one story at a time...'}
                    </p>

                    {/* Score stats */}
                    <div className="grid grid-cols-3 gap-2 w-full mt-5 pt-4 border-t border-slate-200/50 dark:border-slate-850/50 text-slate-500 dark:text-slate-400 text-center">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Stories</p>
                        <p className="text-sm font-black text-slate-700 dark:text-slate-350">{user.storiesCount}</p>
                      </div>
                      <div className="border-x border-slate-200/40 dark:border-slate-850/40">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Likes</p>
                        <p className="text-sm font-black text-slate-700 dark:text-slate-350">{user.likesReceived}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Visited</p>
                        <p className="text-sm font-black text-slate-700 dark:text-slate-350">{user.countriesCount}🌎</p>
                      </div>
                    </div>

                    <div className="w-full mt-4 bg-teal-500/10 text-teal-600 dark:text-teal-450 dark:bg-teal-950/20 py-2.5 rounded-2xl font-black text-xs">
                      {user.score} POINTS
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Rest of the list */}
            {users.length > 3 && (
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-3xl p-6 shadow-sm overflow-hidden">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 px-2">
                  Nomad Rankings
                </h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-850">
                  {users.slice(3).map((user, idx) => (
                    <div 
                      key={user.id}
                      onClick={() => navigate(`/profile/${user.username}`)}
                      className="cursor-pointer flex items-center justify-between py-4 px-2 hover:bg-slate-50/65 dark:hover:bg-slate-850/40 rounded-2xl transition-all"
                    >
                      <div className="flex items-center space-x-4">
                        {/* Rank index */}
                        <span className="w-6 text-sm font-black text-slate-400 dark:text-slate-650 text-center">
                          #{idx + 4}
                        </span>

                        <img
                          src={user.profileImage ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${user.profileImage}` : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                          alt={user.username}
                          className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-800 shadow-sm"
                        />

                        <div>
                          <h4 className="font-display font-bold text-sm text-slate-800 dark:text-white">
                            {user.username}
                          </h4>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                            {user.badgesCount} badges earned
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-6 text-right">
                        <div className="hidden sm:flex space-x-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <span>{user.storiesCount} stories</span>
                          <span>•</span>
                          <span>{user.likesReceived} likes</span>
                          <span>•</span>
                          <span>{user.countriesCount} countries</span>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-950 px-3.5 py-1.5 rounded-xl border border-slate-100 dark:border-slate-850">
                          <span className="text-xs font-black text-teal-600 dark:text-teal-400">
                            {user.score} pts
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Scoring guide alert */}
            <div className="bg-teal-500/5 dark:bg-teal-950/10 border border-teal-500/10 rounded-3xl p-5 flex items-start space-x-3.5 text-xs text-teal-700 dark:text-teal-400">
              <Sparkles className="flex-shrink-0 mt-0.5 text-teal-500" size={16} />
              <div>
                <p className="font-bold">How points are calculated:</p>
                <p className="text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Explorer points are calculated based on your platform contributions:
                  <strong> 10 pts</strong> for every travel story shared,
                  <strong> 5 pts</strong> for every unique country visited, and
                  <strong> 2 pts</strong> for each comment/like received on your tales.
                </p>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default Leaderboard;
