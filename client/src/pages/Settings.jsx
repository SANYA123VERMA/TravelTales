import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Settings as SettingsIcon, Save, Volume2, VolumeX, Sparkles, MapPin, Check, Plus, Trash2, Camera } from 'lucide-react';

const Settings = () => {
  const { user, token, updateUser } = useAuth();
  const [bio, setBio] = useState('');
  const [countries, setCountries] = useState([]);
  const [newCountry, setNewCountry] = useState('');
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Ambient sound states
  const [soundEnabled, setSoundEnabled] = useState(localStorage.getItem('tt_sound_enabled') === 'true');
  const [soundType, setSoundType] = useState(localStorage.getItem('tt_sound_type') || 'ocean');
  const [volume, setVolume] = useState(parseFloat(localStorage.getItem('tt_sound_volume') || '0.5'));

  useEffect(() => {
    if (user) {
      setBio(user.bio || '');
      try {
        setCountries(JSON.parse(user.countriesVisited || '[]'));
      } catch (e) {
        setCountries([]);
      }
      if (user.profileImage) {
        setPreviewUrl(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${user.profileImage}`);
      }
    }
  }, [user]);

  const handleAddCountry = (e) => {
    e.preventDefault();
    if (newCountry.trim() && !countries.includes(newCountry.trim())) {
      setCountries([...countries, newCountry.trim()]);
      setNewCountry('');
    }
  };

  const handleRemoveCountry = (countryToRemove) => {
    setCountries(countries.filter(c => c !== countryToRemove));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSoundToggle = (enabled) => {
    setSoundEnabled(enabled);
    localStorage.setItem('tt_sound_enabled', enabled ? 'true' : 'false');
    // Dispatch custom event to notify global audio player
    window.dispatchEvent(new Event('tt_audio_settings_changed'));
  };

  const handleSoundTypeChange = (type) => {
    setSoundType(type);
    localStorage.setItem('tt_sound_type', type);
    window.dispatchEvent(new Event('tt_audio_settings_changed'));
  };

  const handleVolumeChange = (vol) => {
    setVolume(vol);
    localStorage.setItem('tt_sound_volume', vol.toString());
    window.dispatchEvent(new Event('tt_audio_settings_changed'));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    setError('');

    try {
      const formData = new FormData();
      formData.append('bio', bio);
      formData.append('countriesVisited', JSON.stringify(countries));
      if (profileImageFile) {
        formData.append('profileImage', profileImageFile);
      }

      const response = await axios.put(
        (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/users/profile',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      updateUser(response.data);
      setSuccess('Profile settings saved successfully!');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-16 transition-colors duration-300">
      <div className="max-w-3xl mx-auto px-4">
        
        {/* Header */}
        <div className="flex items-center space-x-2.5 border-b border-slate-200 dark:border-slate-800 pb-6 mb-8">
          <SettingsIcon size={24} className="text-teal-500" />
          <h1 className="font-display font-black text-2xl text-slate-800 dark:text-white">
            Wanderer Settings
          </h1>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 rounded-2xl flex items-center space-x-2.5 text-sm text-emerald-700 dark:text-emerald-450">
            <Check size={18} className="flex-shrink-0 text-emerald-500" />
            <span className="font-bold">{success}</span>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/40 rounded-2xl flex items-center space-x-2.5 text-sm text-red-650 dark:text-red-400">
            <span className="font-medium">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Main Settings Form */}
          <div className="md:col-span-8 space-y-6">
            <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              
              <h2 className="font-display font-bold text-base text-slate-800 dark:text-white flex items-center space-x-2">
                <span>Personal Profile</span>
              </h2>

              {/* Profile Image Preview */}
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <img
                    src={previewUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                    alt="Preview"
                    className="w-16 h-16 rounded-full object-cover border-2 border-teal-500 shadow-sm"
                  />
                  <label htmlFor="avatar-upload" className="absolute bottom-0 right-0 p-1.5 bg-teal-500 text-white rounded-full hover:bg-teal-650 shadow cursor-pointer border border-white dark:border-slate-900">
                    <Camera size={10} />
                    <input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-350">Profile Picture</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Click camera icon to change</p>
                </div>
              </div>

              {/* Bio */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Biography / Pitch
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell the world about your epic wanderlust stories..."
                  rows="4"
                  className="w-full p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-teal-500 text-xs font-semibold text-slate-800 dark:text-white placeholder-slate-450 transition-all"
                />
              </div>

              {/* Visited Countries */}
              <div className="space-y-3 pt-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Countries Visited
                </label>
                
                {/* List */}
                {countries.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {countries.map((c) => (
                      <span 
                        key={c} 
                        className="inline-flex items-center space-x-1 px-3 py-1 bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 rounded-lg text-xs font-bold border border-teal-500/10"
                      >
                        <MapPin size={10} />
                        <span>{c}</span>
                        <button 
                          type="button" 
                          onClick={() => handleRemoveCountry(c)}
                          className="hover:text-red-500 font-bold pl-1.5 text-center cursor-pointer"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] font-semibold text-slate-450 dark:text-slate-500">
                    No countries registered yet.
                  </p>
                )}

                {/* Form to Add */}
                <div className="flex space-x-2 mt-2">
                  <input
                    type="text"
                    placeholder="Add country..."
                    value={newCountry}
                    onChange={(e) => setNewCountry(e.target.value)}
                    className="flex-grow px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-teal-500 text-xs font-semibold text-slate-800 dark:text-white placeholder-slate-450 transition-all"
                  />
                  <button
                    type="button"
                    onClick={handleAddCountry}
                    className="px-4 py-2.5 bg-teal-500 text-white rounded-xl text-xs font-bold hover:bg-teal-650 flex items-center space-x-1 shadow-md shadow-teal-500/10"
                  >
                    <Plus size={12} />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white font-bold rounded-2xl flex items-center justify-center space-x-2 shadow-lg shadow-teal-500/15 disabled:opacity-50 mt-4"
              >
                <Save size={16} />
                <span>Save Profile Changes</span>
              </button>

            </form>
          </div>

          {/* Sound & Music Settings Sidebar */}
          <div className="md:col-span-4 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-3xl p-6 shadow-sm space-y-5">
              <h3 className="font-display font-bold text-base text-slate-850 dark:text-white flex items-center space-x-2">
                <Volume2 className="text-teal-500" size={18} />
                <span>Ambient Music</span>
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed font-semibold">
                Set the mood with ambient background soundscapes as you explore travel stories.
              </p>

              {/* Sound Enabled Switch */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-850">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-350">Enable Sounds</span>
                <button
                  type="button"
                  onClick={() => handleSoundToggle(!soundEnabled)}
                  className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-1 ${
                    soundEnabled ? 'bg-teal-500' : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                >
                  <span className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform ${
                    soundEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {soundEnabled && (
                <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-850 animate-fade-in">
                  
                  {/* Select sound track */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                      Select Soundscape
                    </label>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { name: 'ocean', label: '🌊 Ocean Waves' },
                        { name: 'rain', label: '🌧️ Heavy Rain' },
                        { name: 'forest', label: '🌲 Forest Ambience' },
                      ].map((track) => (
                        <button
                          key={track.name}
                          type="button"
                          onClick={() => handleSoundTypeChange(track.name)}
                          className={`w-full py-2.5 px-3 rounded-xl border text-left text-xs font-bold flex items-center justify-between transition-all ${
                            soundType === track.name
                              ? 'border-teal-500 bg-teal-50/40 dark:bg-teal-950/20 text-teal-650 dark:text-teal-400'
                              : 'border-slate-150 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          <span>{track.label}</span>
                          {soundType === track.name && <Check size={12} />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Volume Slider */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide flex justify-between">
                      <span>Volume</span>
                      <span>{Math.round(volume * 100)}%</span>
                    </label>
                    <div className="flex items-center space-x-2">
                      <VolumeX size={14} className="text-slate-400" />
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={volume}
                        onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                        className="w-full accent-teal-500 bg-slate-100 dark:bg-slate-800 rounded-lg h-1.5"
                      />
                      <Volume2 size={14} className="text-slate-400" />
                    </div>
                  </div>

                </div>
              )}
            </div>

            {/* Travel Gamification Badges Alert */}
            <div className="bg-gradient-to-br from-yellow-500/5 to-amber-500/10 border border-yellow-500/10 rounded-3xl p-6 text-center shadow-sm">
              <Sparkles className="mx-auto text-yellow-500 mb-3" size={24} />
              <h4 className="font-display font-bold text-sm text-slate-800 dark:text-white">Travel Rewards</h4>
              <p className="text-[11px] text-slate-550 dark:text-slate-400 mt-2 leading-relaxed font-semibold">
                Earn badges and move up the global leaderboard by sharing stories, detailing expenses, and mapping your journey routes!
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;
