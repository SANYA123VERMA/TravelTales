import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  MapPin, 
  Calendar, 
  Tag, 
  Image as ImageIcon, 
  Upload, 
  Sparkles, 
  X, 
  AlertCircle, 
  ArrowRight,
  ClipboardCheck,
  Check,
  Plus,
  Trash2,
  Tv,
  DollarSign,
  Compass as Route
} from 'lucide-react';
import LeafletMap from '../components/LeafletMap';

const categories = ['Adventure', 'Beach', 'Cultural', 'Food', 'RoadTrip', 'Nature', 'CityBreak'];

const CreateTale = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    country: '',
    travelDate: new Date().toISOString().split('T')[0],
    category: 'Adventure',
  });

  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // New advanced fields state
  const [tags, setTags] = useState('');
  const [expenses, setExpenses] = useState({
    hotel: 0,
    transport: 0,
    food: 0,
    activities: 0
  });
  const [itinerary, setItinerary] = useState([]);
  const [videoLinks, setVideoLinks] = useState('');

  // AI states
  const [aiLoading, setAiLoading] = useState(false);
  const [beautifyLoading, setBeautifyLoading] = useState(false);
  const [beautifyResult, setBeautifyResult] = useState('');
  const [generatedCaption, setGeneratedCaption] = useState('');
  const [generatedSummary, setGeneratedSummary] = useState('');
  const [captionKeywords, setCaptionKeywords] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 5) {
      setError('You can upload up to 5 images only');
      return;
    }

    setImages((prev) => [...prev, ...files]);
    
    // Create preview URLs
    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreviews((prev) => [...prev, ...previews]);
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
    setImagePreviews((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleMapLocationSelect = (data) => {
    setFormData((prev) => ({
      ...prev,
      location: data.city || prev.location,
      country: data.country || prev.country,
    }));
  };

  // Call AI Caption Generator Endpoint
  const handleGenerateCaption = async () => {
    if (!formData.location || !formData.country) {
      setError('Please set a location and country first before generating captions');
      return;
    }
    setAiLoading(true);
    try {
      const response = await axios.post((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/ai/caption', {
        location: formData.location,
        country: formData.country,
        category: formData.category,
        keywords: captionKeywords
      });
      setGeneratedCaption(response.data.caption);
    } catch (err) {
      console.error(err);
      setError('AI Caption generation failed');
    } finally {
      setAiLoading(false);
    }
  };

  // Call AI Summary Generator Endpoint
  const handleGenerateSummary = async () => {
    if (!formData.title || !formData.description) {
      setError('Please add a title and description first before generating summaries');
      return;
    }
    setAiLoading(true);
    try {
      const response = await axios.post((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/ai/summary', {
        title: formData.title,
        location: formData.location || 'Local',
        country: formData.country || 'Local',
        category: formData.category,
        description: formData.description,
      });
      setGeneratedSummary(response.data.summary);
    } catch (err) {
      console.error(err);
      setError('AI Summary generation failed');
    } finally {
      setAiLoading(false);
    }
  };

  // AI Story Beautifier
  const handleBeautifyStory = async () => {
    if (!formData.description) {
      setError('Please write some raw description first before beautifying');
      return;
    }
    setBeautifyLoading(true);
    setBeautifyResult('');
    try {
      const response = await axios.post((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/ai/beautify', {
        text: formData.description
      });
      setBeautifyResult(response.data.beautified);
    } catch (err) {
      console.error(err);
      setError('AI Story Beautifier failed');
    } finally {
      setBeautifyLoading(false);
    }
  };

  // Itinerary Handlers
  const handleAddItineraryDay = () => {
    setItinerary([
      ...itinerary,
      { day: itinerary.length + 1, location: '', activities: '' }
    ]);
  };

  const handleRemoveItineraryDay = (index) => {
    const updated = itinerary.filter((_, idx) => idx !== index).map((day, idx) => ({
      ...day,
      day: idx + 1
    }));
    setItinerary(updated);
  };

  const handleItineraryChange = (index, field, value) => {
    const updated = [...itinerary];
    updated[index][field] = value;
    setItinerary(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { title, description, location, country, travelDate, category } = formData;

    if (!title || !description || !location || !country || !travelDate || !category) {
      setError('All fields are required');
      return;
    }

    if (images.length === 0) {
      setError('Please upload at least one image');
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append('title', title);
      data.append('description', description);
      data.append('location', location);
      data.append('country', country);
      data.append('travelDate', travelDate);
      data.append('category', category);
      
      // Clean tags & videos
      const tagsArray = tags.split(',').map(t => t.trim()).filter(Boolean);
      const videosArray = videoLinks.split(',').map(v => v.trim()).filter(Boolean);

      data.append('tags', JSON.stringify(tagsArray));
      data.append('expenses', JSON.stringify(expenses));
      data.append('itinerary', JSON.stringify(itinerary));
      data.append('videos', JSON.stringify(videosArray));

      images.forEach((img) => {
        data.append('images', img);
      });

      await axios.post((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/tales', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      navigate('/explore');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to create travel story. Verify parameters.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-16 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8">
          <h1 className="font-display font-black text-3xl text-slate-800 dark:text-white tracking-tight">
            Share Your Journey
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">
            Pin a destination, upload photos, and tell the world about your experiences
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/50 rounded-2xl flex items-center space-x-2.5 text-sm text-red-600 dark:text-red-400">
            <AlertCircle size={18} className="flex-shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Story Form */}
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6 transition-colors duration-300">
              
              {/* Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Story Title
                </label>
                <input
                  type="text"
                  name="title"
                  placeholder="e.g. Lost in the Streets of Rome"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:border-teal-500 dark:focus:border-teal-500 text-slate-800 dark:text-white placeholder-slate-400 text-sm font-medium transition-colors"
                />
              </div>

              {/* Grid location details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {/* Location */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center space-x-1">
                    <MapPin size={12} className="text-teal-500" />
                    <span>City/Location</span>
                  </label>
                  <input
                    type="text"
                    name="location"
                    placeholder="Rome, Kyoto..."
                    value={formData.location}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:border-teal-500 dark:focus:border-teal-500 text-slate-800 dark:text-white placeholder-slate-400 text-sm font-medium transition-colors"
                  />
                </div>

                {/* Country */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Country
                  </label>
                  <input
                    type="text"
                    name="country"
                    placeholder="Italy, Japan..."
                    value={formData.country}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:border-teal-500 dark:focus:border-teal-500 text-slate-800 dark:text-white placeholder-slate-400 text-sm font-medium transition-colors"
                  />
                </div>

                {/* Category */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center space-x-1">
                    <Tag size={12} className="text-teal-500" />
                    <span>Category</span>
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:border-teal-500 dark:focus:border-teal-500 text-slate-800 dark:text-white text-sm font-medium transition-colors"
                  >
                    {categories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center space-x-1">
                  <Calendar size={12} className="text-teal-500" />
                  <span>Travel Date</span>
                </label>
                <input
                  type="date"
                  name="travelDate"
                  value={formData.travelDate}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:border-teal-500 dark:focus:border-teal-500 text-slate-800 dark:text-white text-sm font-medium transition-colors"
                />
              </div>

              {/* Image Picker */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center space-x-1">
                  <ImageIcon size={12} className="text-teal-500" />
                  <span>Upload Photos (Max 5)</span>
                </label>
                <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-2xl p-6 flex flex-col items-center justify-center relative hover:border-teal-500 transition-colors group">
                  <Upload className="text-slate-400 group-hover:text-teal-500 transition-colors mb-2" size={32} />
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-bold mb-1">Click to select files</span>
                  <span className="text-[10px] text-slate-400">JPEG, PNG, WebP up to 10MB each</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>

                {/* Previews */}
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
                    {imagePreviews.map((preview, idx) => (
                      <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 shadow-sm group">
                        <img src={preview} alt="Thumbnail Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-650 shadow"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Story Description with AI Beautifier */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Description / Story Content
                  </label>
                  <button
                    type="button"
                    onClick={handleBeautifyStory}
                    disabled={beautifyLoading}
                    className="text-[10px] font-bold text-teal-600 dark:text-teal-400 flex items-center space-x-1 px-2.5 py-1 rounded-lg border border-teal-500/20 hover:bg-teal-50 dark:hover:bg-teal-950/20 transition-all cursor-pointer"
                  >
                    <Sparkles size={10} className="animate-pulse" />
                    <span>{beautifyLoading ? 'Beautifying...' : 'AI Story Beautifier'}</span>
                  </button>
                </div>
                
                {beautifyResult && (
                  <div className="p-4 bg-teal-50/50 dark:bg-teal-950/20 border border-teal-200/50 dark:border-teal-800/40 rounded-2xl space-y-2.5 mb-2 animate-fade-in">
                    <p className="text-xs text-slate-700 dark:text-slate-350 leading-relaxed font-semibold italic">
                      "{beautifyResult}"
                    </p>
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, description: beautifyResult }));
                          setBeautifyResult('');
                        }}
                        className="px-3 py-1.5 bg-teal-500 text-white rounded-lg text-[10px] font-bold hover:bg-teal-655 transition-colors cursor-pointer"
                      >
                        Apply AI Story
                      </button>
                      <button
                        type="button"
                        onClick={() => setBeautifyResult('')}
                        className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 rounded-lg text-[10px] font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        Discard
                      </button>
                    </div>
                  </div>
                )}

                <textarea
                  name="description"
                  rows="7"
                  placeholder="Share your detailed travel experience here... Where did you go, what did you see, any travel recommendations?"
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:border-teal-500 dark:focus:border-teal-500 text-slate-800 dark:text-white placeholder-slate-400 text-sm font-medium transition-colors resize-none leading-relaxed"
                />
              </div>

              {/* Commas Separated Tags & Video Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center space-x-1">
                    <Tag size={12} className="text-teal-500" />
                    <span>Tags (comma-separated)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. beach, budget, summer, solo"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:border-teal-500 text-slate-800 dark:text-white placeholder-slate-400 text-sm font-medium transition-colors"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center space-x-1">
                    <Tv size={12} className="text-teal-500" />
                    <span>Video Links (comma-separated URLs)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. https://youtube.com/watch?v=..."
                    value={videoLinks}
                    onChange={(e) => setVideoLinks(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:border-teal-500 text-slate-800 dark:text-white placeholder-slate-400 text-sm font-medium transition-colors"
                  />
                </div>
              </div>

              {/* Expenses Breakdown */}
              <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-3xl border border-slate-150 dark:border-slate-850 space-y-4 pt-4">
                <h4 className="font-display font-bold text-sm text-slate-850 dark:text-white flex items-center space-x-1.5">
                  <DollarSign size={16} className="text-teal-500" />
                  <span>Travel Budget & Expenses Tracker</span>
                </h4>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">🏨 Hotel / Stay</label>
                    <input
                      type="number"
                      min="0"
                      value={expenses.hotel}
                      onChange={(e) => setExpenses({ ...expenses, hotel: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:border-teal-500"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">✈️ Transport</label>
                    <input
                      type="number"
                      min="0"
                      value={expenses.transport}
                      onChange={(e) => setExpenses({ ...expenses, transport: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:border-teal-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">🍲 Food & Dining</label>
                    <input
                      type="number"
                      min="0"
                      value={expenses.food}
                      onChange={(e) => setExpenses({ ...expenses, food: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:border-teal-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">🎟️ Activities</label>
                    <input
                      type="number"
                      min="0"
                      value={expenses.activities}
                      onChange={(e) => setExpenses({ ...expenses, activities: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:border-teal-500"
                    />
                  </div>
                </div>
              </div>

              {/* Day-by-Day Journey Itinerary */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center space-x-1.5">
                    <Route size={14} className="text-teal-500" />
                    <span>Day-by-Day Journey Itinerary</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddItineraryDay}
                    className="text-[10px] font-bold text-white bg-teal-500 hover:bg-teal-650 flex items-center space-x-1 px-3 py-1.5 rounded-lg shadow-sm cursor-pointer"
                  >
                    <Plus size={10} />
                    <span>Add Day Route</span>
                  </button>
                </div>
                
                {itinerary.length > 0 ? (
                  <div className="space-y-3">
                    {itinerary.map((day, idx) => (
                      <div key={idx} className="flex items-start space-x-3 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl animate-fade-in relative group">
                        
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-xs">
                          {day.day}
                        </div>
                        
                        <div className="flex-grow grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <input
                            type="text"
                            placeholder="Destination/Location for Day"
                            value={day.location}
                            onChange={(e) => handleItineraryChange(idx, 'location', e.target.value)}
                            className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl text-xs font-semibold focus:outline-none focus:border-teal-500"
                          />
                          <input
                            type="text"
                            placeholder="Activities & recommendations"
                            value={day.activities}
                            onChange={(e) => handleItineraryChange(idx, 'activities', e.target.value)}
                            className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl text-xs font-semibold focus:outline-none focus:border-teal-500"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveItineraryDay(idx)}
                          className="p-2 text-slate-450 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-850 self-center ml-2 cursor-pointer"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center text-[10px] text-slate-400 font-bold uppercase">
                    No itinerary roadmap added yet. Click "+ Add Day Route" to plan.
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center space-x-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-7 py-3.5 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white rounded-2xl font-bold shadow-md flex items-center justify-center space-x-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>Publish Tale</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="px-6 py-3.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

            </form>
          </div>

          {/* Interactive Map Selector and AI Sidebar Panel */}
          <div className="space-y-6">
            
            {/* Map Pinning Box */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm transition-colors duration-300">
              <h3 className="font-display font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">
                Interactive Pin Selector
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 font-medium">
                Click on the map to pin your location. We will automatically geocode the city and country!
              </p>
              
              <LeafletMap
                onLocationSelect={handleMapLocationSelect}
                interactive={true}
                height="280px"
              />
            </div>

            {/* AI Generator Panel */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6 transition-colors duration-300">
              <div className="flex items-center space-x-2 text-teal-600 dark:text-teal-400">
                <Sparkles size={20} className="animate-pulse" />
                <h3 className="font-display font-extrabold text-slate-800 dark:text-white text-md">
                  Gemini AI Helpers
                </h3>
              </div>

              {/* Caption Gen */}
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Social Caption Generator</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Generates caption for your social feeds based on location and tags.</p>
                </div>
                <input
                  type="text"
                  placeholder="Optional keywords (e.g. sunset, local cuisine)"
                  value={captionKeywords}
                  onChange={(e) => setCaptionKeywords(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-teal-500 text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={handleGenerateCaption}
                  disabled={aiLoading}
                  className="w-full py-2 bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/40 dark:hover:bg-teal-950/80 text-teal-600 dark:text-teal-400 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5"
                >
                  <Sparkles size={12} />
                  <span>{aiLoading ? 'Generating...' : 'Generate Caption'}</span>
                </button>

                {generatedCaption && (
                  <div className="bg-slate-50 dark:bg-slate-950 rounded-xl p-3.5 border border-slate-200/50 dark:border-slate-800 relative group">
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium select-all">
                      {generatedCaption}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedCaption);
                      }}
                      className="absolute right-2 bottom-2 p-1 bg-white dark:bg-slate-800 rounded border shadow text-slate-500 dark:text-slate-400 hover:text-teal-500 text-[10px] font-bold flex items-center space-x-1"
                    >
                      <Check size={10} />
                      <span>Copy</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Summary Gen */}
              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">AI Blog Summary</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Summarize your story into a short intro paragraph.</p>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateSummary}
                  disabled={aiLoading}
                  className="w-full py-2 bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/40 dark:hover:bg-teal-950/80 text-teal-600 dark:text-teal-400 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5"
                >
                  <Sparkles size={12} />
                  <span>{aiLoading ? 'Analyzing...' : 'Summarize Story'}</span>
                </button>

                {generatedSummary && (
                  <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-3.5 border border-slate-200/50 dark:border-slate-800 relative">
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                      {generatedSummary}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          description: `${generatedSummary}\n\n${prev.description}`
                        }));
                        setGeneratedSummary('');
                      }}
                      className="w-full mt-2 py-1.5 bg-teal-500 text-white hover:bg-teal-600 text-[10px] font-bold rounded-lg transition-colors flex items-center justify-center space-x-1"
                    >
                      <span>Insert at Top of Story</span>
                    </button>
                  </div>
                )}
              </div>

            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default CreateTale;
