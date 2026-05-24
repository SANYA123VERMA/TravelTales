import React from 'react';
import { Compass, Mail, Github, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          {/* Brand */}
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-gradient-to-tr from-teal-400 to-emerald-600 rounded-lg text-white">
              <Compass size={16} />
            </div>
            <span className="font-display font-extrabold text-md tracking-tight text-slate-850 dark:text-white">
              Travel Tales
            </span>
          </div>

          {/* Links */}
          <div className="flex space-x-6 text-sm text-slate-500 dark:text-slate-400">
            <Link to="/" className="hover:text-teal-500 transition-colors">Home</Link>
            <Link to="/explore" className="hover:text-teal-500 transition-colors">Explore</Link>
            <a href="#" className="hover:text-teal-500 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-teal-500 transition-colors">Terms of Service</a>
          </div>

          {/* Copy and social */}
          <div className="flex items-center space-x-4">
            <span className="text-xs text-slate-400 flex items-center">
              Made with <Heart size={10} className="mx-1 text-red-500 animate-pulse" /> &copy; {new Date().getFullYear()} Travel Tales.
            </span>
            <div className="flex space-x-3 text-slate-400">
              <a href="#" className="hover:text-teal-500"><Github size={16} /></a>
              <a href="#" className="hover:text-teal-500"><Mail size={16} /></a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
