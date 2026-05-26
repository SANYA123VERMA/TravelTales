import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Menu, 
  X, 
  Compass, 
  PlusCircle, 
  LayoutDashboard, 
  Heart, 
  User as UserIcon, 
  LogOut, 
  Sun, 
  Moon,
  Compass as LogoIcon,
  Trophy,
  Sparkles,
  Bell,
  Settings as SettingsIcon
} from 'lucide-react';
import axios from 'axios';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('tt_theme') === 'dark' || 
    (!localStorage.getItem('tt_theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );
  const [notificationsCount, setNotificationsCount] = useState(0);

  // Handle dark mode toggle
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      localStorage.setItem('tt_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      localStorage.setItem('tt_theme', 'light');
    }
  }, [darkMode]);

  // Monitor scroll to apply background blurring
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch notifications count on mount and polling
  useEffect(() => {
    if (!user) {
      setNotificationsCount(0);
      return;
    }

    const fetchNotificationCount = async () => {
      try {
        const response = await axios.get((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/notifications');
        setNotificationsCount(response.data.length);
      } catch (err) {
        console.error('Error fetching notifications in navbar:', err);
      }
    };

    fetchNotificationCount();
    const interval = setInterval(fetchNotificationCount, 15000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { name: 'Explore', path: '/explore', icon: Compass },
    { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
    ...(user ? [
      { name: 'AI Planner', path: '/ai-planner', icon: Sparkles },
      { name: 'Share Story', path: '/create', icon: PlusCircle },
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Favorites', path: '/favorites', icon: Heart },
    ] : []),
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled 
        ? 'py-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-md border-b border-slate-200/50 dark:border-slate-800/50' 
        : 'py-5 bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="p-2 bg-gradient-to-tr from-teal-400 to-emerald-600 rounded-xl text-white shadow-lg group-hover:scale-105 transition-transform duration-300">
              <LogoIcon size={20} className="animate-spin-slow" />
            </div>
            <span className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-teal-500 to-emerald-600 bg-clip-text text-transparent dark:from-teal-400 dark:to-emerald-500">
              Travel Tales
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive(link.path)
                      ? 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40'
                      : 'text-slate-600 hover:text-teal-500 dark:text-slate-400 dark:hover:text-teal-400'
                  }`}
                >
                  <Icon size={16} />
                  <span>{link.name}</span>
                </Link>
              );
            })}

            {/* Notification Bell */}
            {user && (
              <Link
                to="/notifications"
                className="p-2 rounded-lg text-slate-500 hover:text-teal-500 dark:text-slate-400 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
                title="Notifications"
              >
                <Bell size={18} className={notificationsCount > 0 ? "animate-pulse text-teal-500" : ""} />
                {notificationsCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-full flex items-center justify-center text-[9px] font-bold shadow-md shadow-red-500/25">
                    {notificationsCount}
                  </span>
                )}
              </Link>
            )}

            {/* Theme Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg text-slate-500 hover:text-teal-500 dark:text-slate-400 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Toggle theme"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Profile / Auth actions */}
            {user ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <img
                    src={user.profileImage ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${user.profileImage}` : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                    alt={user.username}
                    className="w-8 h-8 rounded-full object-cover border-2 border-teal-500 shadow-sm"
                  />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {user.username}
                  </span>
                </button>

                {/* Dropdown Menu */}
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 py-1.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-1 group-hover:translate-y-0 z-50">
                  <Link
                    to={`/profile/${user.username}`}
                    className="flex items-center space-x-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/50"
                  >
                    <UserIcon size={16} />
                    <span>My Profile</span>
                  </Link>
                  <Link
                    to="/settings"
                    className="flex items-center space-x-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/50"
                  >
                    <SettingsIcon size={16} />
                    <span>Settings</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 text-left border-t border-slate-100 dark:border-slate-700/50"
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-teal-500 dark:hover:text-teal-400"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white shadow-md hover:shadow-lg transition-all duration-300 transform active:scale-95"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            {user && (
              <Link
                to="/notifications"
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 relative"
                title="Notifications"
              >
                <Bell size={18} className={notificationsCount > 0 ? "animate-pulse text-teal-500" : ""} />
                {notificationsCount > 0 && (
                  <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-full flex items-center justify-center text-[8px] font-bold shadow-md">
                    {notificationsCount}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 top-[60px] bg-slate-900/20 dark:bg-black/40 backdrop-blur-sm z-40" onClick={() => setIsOpen(false)}>
          <div 
            className="absolute top-0 right-0 w-64 h-screen bg-white dark:bg-slate-900 border-l border-slate-250 dark:border-slate-800 shadow-2xl p-6 flex flex-col space-y-6 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Nav links */}
            <div className="flex flex-col space-y-3">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-base font-medium transition-colors ${
                      isActive(link.path)
                        ? 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40'
                        : 'text-slate-700 hover:text-teal-500 dark:text-slate-300'
                    }`}
                  >
                    <Icon size={18} />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* Profile/Auth Actions */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col space-y-4">
              {user ? (
                <>
                  <Link
                    to={`/profile/${user.username}`}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-3 px-3"
                  >
                    <img
                      src={user.profileImage ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${user.profileImage}` : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                      alt={user.username}
                      className="w-10 h-10 rounded-full object-cover border-2 border-teal-500 shadow-sm"
                    />
                    <div className="text-left">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{user.username}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>
                  </Link>

                  <Link
                    to="/settings"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-3 px-3 py-2 text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl"
                  >
                    <SettingsIcon size={18} className="text-slate-500" />
                    <span className="text-sm font-semibold">Settings</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-3 px-3 py-2.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/10 rounded-xl w-full text-left"
                  >
                    <LogOut size={18} />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <div className="flex flex-col space-y-3 px-3">
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="w-full py-2.5 text-center font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsOpen(false)}
                    className="w-full py-2.5 text-center font-medium bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl shadow-md"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
