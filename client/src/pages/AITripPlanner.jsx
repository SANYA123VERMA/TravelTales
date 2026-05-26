import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Calendar, DollarSign, Compass, AlertCircle, RefreshCw, Send, Check } from 'lucide-react';

const AITripPlanner = () => {
  const { token } = useAuth();
  const [formData, setFormData] = useState({
    destination: '',
    budget: 'Medium',
    days: 3,
    type: 'Adventure',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [plan, setPlan] = useState(null);

  const moods = [
    { name: 'Adventure', icon: '🧗‍♂️', desc: 'Thrills and outdoor exploration' },
    { name: 'Romantic', icon: '💑', desc: 'Perfect for couples and scenery' },
    { name: 'Relaxation', icon: '🧘‍♀️', desc: 'Unwind and rest' },
    { name: 'Solo Travel', icon: '🎒', desc: 'Indie exploration' },
    { name: 'Food Exploration', icon: '🍜', desc: 'Culinary delight focus' },
  ];

  const budgets = [
    { label: 'Budget-Friendly', value: 'Low', icon: '💵' },
    { label: 'Moderate Spend', value: 'Medium', icon: '💵💵' },
    { label: 'Luxury Experience', value: 'Premium', icon: '💵💵💵' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.destination) {
      setError('Please enter a destination');
      return;
    }

    setLoading(true);
    setError('');
    setPlan(null);

    try {
      const response = await axios.post(
        (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/ai/plan',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setPlan(response.data.plan);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to generate itinerary. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-16 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-teal-500/10 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 text-xs font-semibold uppercase tracking-wider mb-4 border border-teal-500/20">
            <Sparkles size={14} className="animate-pulse" />
            <span>AI Travel Concierge</span>
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-slate-800 dark:text-white tracking-tight">
            AI-Powered Trip Planner
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base mt-2 font-medium">
            Enter your preferences and let our advanced AI engineer a personalized day-by-day itinerary tailored just for you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Config Form Card */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-3xl p-6 sm:p-8 shadow-sm transition-all duration-300">
            <h2 className="font-display font-bold text-lg text-slate-800 dark:text-white mb-6 flex items-center space-x-2">
              <Compass className="text-teal-500" size={20} />
              <span>Configure Journey</span>
            </h2>

            {error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/40 rounded-2xl flex items-center space-x-2.5 text-sm text-red-650 dark:text-red-400">
                <AlertCircle size={18} className="flex-shrink-0" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Destination */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Where to?
                </label>
                <input
                  type="text"
                  placeholder="e.g., Paris, Tokyo, Bali"
                  value={formData.destination}
                  onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-teal-500 dark:focus:border-teal-500 text-slate-800 dark:text-white placeholder-slate-450 text-sm font-medium transition-all"
                  required
                />
              </div>

              {/* Days count */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex justify-between">
                  <span>Duration</span>
                  <span className="text-teal-650 dark:text-teal-400">{formData.days} Days</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={formData.days}
                  onChange={(e) => setFormData({ ...formData, days: parseInt(e.target.value) })}
                  className="w-full accent-teal-500 bg-slate-100 dark:bg-slate-800 rounded-lg h-2"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-bold px-1">
                  <span>1 Day</span>
                  <span>5 Days</span>
                  <span>10 Days</span>
                </div>
              </div>

              {/* Budget */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Budget Level
                </label>
                <div className="space-y-2">
                  {budgets.map((b) => (
                    <button
                      key={b.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, budget: b.value })}
                      className={`w-full flex items-center justify-between p-3.5 border rounded-2xl text-left transition-all ${
                        formData.budget === b.value
                          ? 'border-teal-500 bg-teal-50/40 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 shadow-sm'
                          : 'border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-350'
                      }`}
                    >
                      <span className="text-sm font-semibold">{b.label}</span>
                      <span className="text-sm">{b.icon}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mood / Type */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Travel Vibe
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {moods.map((m) => (
                    <button
                      key={m.name}
                      type="button"
                      onClick={() => setFormData({ ...formData, type: m.name })}
                      className={`w-full flex items-center space-x-3 p-3 border rounded-2xl text-left transition-all ${
                        formData.type === m.name
                          ? 'border-teal-500 bg-teal-50/40 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 shadow-sm'
                          : 'border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-350'
                      }`}
                    >
                      <span className="text-lg">{m.icon}</span>
                      <div>
                        <p className="text-xs font-bold">{m.name}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{m.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-4 rounded-2xl font-bold bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white shadow-lg shadow-teal-500/10 hover:shadow-teal-500/20 transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:pointer-events-none"
              >
                {loading ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    <span>Analyzing & Designing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    <span>Generate Itinerary</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Results Plan Display */}
          <div className="lg:col-span-8">
            {loading && (
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-3xl p-8 shadow-sm space-y-6 animate-pulse">
                <div className="h-6 bg-slate-200 dark:bg-slate-800 w-1/3 rounded-md" />
                <div className="h-4 bg-slate-200 dark:bg-slate-800 w-1/2 rounded-md" />
                <div className="space-y-4 pt-6">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="border border-slate-100 dark:border-slate-800 rounded-2xl p-5 space-y-3">
                      <div className="h-5 bg-slate-200 dark:bg-slate-800 w-1/4 rounded-md" />
                      <div className="h-3 bg-slate-200 dark:bg-slate-800 w-full rounded-md" />
                      <div className="h-3 bg-slate-200 dark:bg-slate-800 w-5/6 rounded-md" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!plan && !loading && (
              <div className="h-[500px] bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-3xl p-8 shadow-sm flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-teal-150 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                  <Compass size={32} className="animate-spin-slow" />
                </div>
                <h3 className="font-display font-black text-xl text-slate-850 dark:text-white">Ready for departure?</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mt-2 font-medium">
                  Configure your destination, duration, budget, and style on the left to review your tailored trip recommendations.
                </p>
              </div>
            )}

            {plan && !loading && (
              <div className="space-y-8 animate-fade-in">
                {/* Intro Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-3xl p-6 sm:p-8 shadow-sm transition-colors duration-300">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 dark:border-slate-800 pb-5 mb-5 space-y-3 sm:space-y-0">
                    <div>
                      <h2 className="font-display font-black text-2xl text-slate-800 dark:text-white">
                        Trip to {plan.destination}
                      </h2>
                      <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-1">
                        {plan.days} Days • {plan.type} • {plan.budget} Budget
                      </p>
                    </div>
                    <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-lg border border-emerald-500/20">
                      <Check size={12} />
                      <span>Ready to go</span>
                    </span>
                  </div>

                  {/* Recommendations */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                      Expert Advice & Recommendations
                    </h3>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {plan.recommendations.map((rec, i) => (
                        <li key={i} className="flex items-start space-x-2 text-xs font-semibold text-slate-600 dark:text-slate-350 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                          <span className="text-teal-500 mr-1 flex-shrink-0">★</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Day-by-Day Timeline */}
                <div className="space-y-4">
                  <h3 className="font-display font-black text-lg text-slate-800 dark:text-white pl-1">
                    Day-by-Day Itinerary
                  </h3>

                  <div className="relative border-l border-teal-550/30 dark:border-teal-500/20 ml-4 space-y-6 py-2">
                    {plan.itinerary.map((day, idx) => (
                      <div key={day.day} className="relative pl-8 group">
                        {/* Bullet Pin */}
                        <div className="absolute left-[-9px] top-1.5 w-4 h-4 bg-teal-500 border-4 border-white dark:border-slate-950 rounded-full shadow group-hover:scale-110 transition-transform" />

                        {/* Content Card */}
                        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all">
                          <span className="text-[10px] font-extrabold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40 px-2.5 py-1 rounded-lg">
                            DAY {day.day}
                          </span>
                          <h4 className="font-display font-bold text-base text-slate-800 dark:text-white mt-2.5">
                            {day.title}
                          </h4>

                          <ul className="mt-4 space-y-2.5">
                            {day.activities.map((act, actIdx) => (
                              <li key={actIdx} className="flex items-start space-x-2.5 text-xs text-slate-600 dark:text-slate-350 font-medium">
                                <span className="w-1.5 h-1.5 bg-teal-500 rounded-full mt-1.5 flex-shrink-0" />
                                <span>{act}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default AITripPlanner;
