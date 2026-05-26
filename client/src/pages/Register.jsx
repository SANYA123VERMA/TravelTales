import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, UserPlus, FileText, Camera, AlertCircle } from 'lucide-react';
import axios from 'axios';

const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    bio: '',
  });
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { username, email, password } = formData;

    if (!username || !email || !password) {
      setError('Please fill in all required fields');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      // Must use FormData for Multer uploads
      const data = new FormData();
      data.append('username', username);
      data.append('email', email);
      data.append('password', password);
      data.append('bio', formData.bio);
      if (profileImage) {
        data.append('profileImage', profileImage);
      }

      const response = await axios.post((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/auth/register', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      login(response.data);
      navigate('/');
    } catch (err) {
      console.error(err);
      if (!err.response) {
        setError('Cannot connect to the backend server. Please verify if the backend is running and VITE_API_URL is configured correctly.');
      } else {
        setError(err.response.data?.message || 'Registration failed. Try a different username/email.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-24 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(#14b8a6_1px,transparent_1px)] [background-size:24px_24px] opacity-15 dark:opacity-10 pointer-events-none" />

      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800/80 p-8 sm:p-10 relative z-10 animate-fade-in transition-colors duration-300">
        <div className="text-center mb-8">
          <h2 className="font-display font-black text-3xl text-slate-850 dark:text-white">Create Account</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 font-medium">Join Travel Tales and start sharing today</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/50 rounded-2xl flex items-center space-x-2.5 text-sm text-red-650 dark:text-red-400">
            <AlertCircle size={18} className="flex-shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Avatar Upload */}
          <div className="flex flex-col items-center mb-6">
            <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 flex items-center justify-center group hover:border-teal-500 transition-colors">
              {imagePreview ? (
                <img src={imagePreview} alt="Avatar Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center text-slate-400">
                  <Camera size={24} />
                  <span className="text-[10px] font-bold mt-1 uppercase">Upload</span>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-semibold">Profile Photo (Optional)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Username */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Username *
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-4 text-slate-400" size={16} />
                <input
                  type="text"
                  name="username"
                  placeholder="wanderer"
                  value={formData.username}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:border-teal-500 dark:focus:border-teal-500 text-slate-800 dark:text-white placeholder-slate-400 text-sm font-medium transition-all"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Email Address *
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-4 text-slate-400" size={16} />
                <input
                  type="email"
                  name="email"
                  placeholder="wanderer@world.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:border-teal-500 dark:focus:border-teal-500 text-slate-800 dark:text-white placeholder-slate-400 text-sm font-medium transition-all"
                />
              </div>
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              Password *
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-4 text-slate-400" size={16} />
              <input
                type="password"
                name="password"
                placeholder="Must be 6+ characters"
                value={formData.password}
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:border-teal-500 dark:focus:border-teal-500 text-slate-800 dark:text-white placeholder-slate-400 text-sm font-medium transition-all"
              />
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              Short Bio
            </label>
            <div className="relative flex items-start">
              <FileText className="absolute left-4 top-3.5 text-slate-400" size={16} />
              <textarea
                name="bio"
                rows="2"
                placeholder="Tell us about your travel style, favorite countries, etc."
                value={formData.bio}
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:border-teal-500 dark:focus:border-teal-500 text-slate-800 dark:text-white placeholder-slate-400 text-sm font-medium transition-all resize-none"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl font-bold bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-605 hover:to-emerald-700 text-white shadow-lg shadow-teal-500/10 hover:shadow-teal-500/20 transition-all duration-305 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:pointer-events-none mt-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <UserPlus size={18} />
                <span>Create Account</span>
              </>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-8 font-medium">
          Already have an account?{' '}
          <Link to="/login" className="text-teal-600 dark:text-teal-400 font-bold hover:underline">
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
