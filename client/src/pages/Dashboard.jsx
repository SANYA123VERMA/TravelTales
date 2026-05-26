import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  PlusCircle, 
  Edit, 
  Trash2, 
  Eye, 
  BarChart2, 
  Heart, 
  MessageSquare, 
  BookOpen, 
  AlertCircle,
  FileText
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [tales, setTales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalStories: 0,
    totalLikes: 0,
    totalComments: 0,
  });

  const fetchUserTales = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/users/${user.username}`);
      const userTales = response.data.tales || [];
      setTales(userTales);
      
      // Compute simple stats
      const likesCount = response.data.stats.likesReceived;
      const commentsCount = userTales.reduce((acc, t) => acc + (t._count?.comments || 0), 0);

      setStats({
        totalStories: userTales.length,
        totalLikes: likesCount,
        totalComments: commentsCount,
      });
    } catch (err) {
      console.error(err);
      setError('Failed to retrieve dashboard details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserTales();
  }, [user]);

  const handleDeleteTale = async (id) => {
    if (!window.confirm('Are you sure you want to delete this travel story? This action cannot be undone.')) {
      return;
    }

    try {
      await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/tales/${id}`);
      // Reload tales list
      fetchUserTales();
    } catch (err) {
      console.error(err);
      setError('Failed to delete story');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Loading manager dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-16 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="font-display font-black text-3xl text-slate-800 dark:text-white tracking-tight">
              Creator Dashboard
            </h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">
              Manage your travel stories, analyze performance metrics, and add new stories
            </p>
          </div>
          <button
            onClick={() => navigate('/create')}
            className="mt-4 sm:mt-0 px-5 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white font-bold shadow-md hover:shadow-lg flex items-center justify-center space-x-1.5 transition-all"
          >
            <PlusCircle size={16} />
            <span>Write New Tale</span>
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 rounded-2xl flex items-center space-x-2 text-sm text-red-600">
            <AlertCircle size={18} className="flex-shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* Stats Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          {/* Stat 1 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm transition-colors duration-300 flex items-center space-x-4">
            <div className="p-3 bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 rounded-xl">
              <BookOpen size={24} />
            </div>
            <div>
              <span className="text-2xl font-extrabold text-slate-800 dark:text-white block">{stats.totalStories}</span>
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Stories Published</span>
            </div>
          </div>

          {/* Stat 2 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm transition-colors duration-300 flex items-center space-x-4">
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-xl">
              <Heart size={24} />
            </div>
            <div>
              <span className="text-2xl font-extrabold text-slate-800 dark:text-white block">{stats.totalLikes}</span>
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Likes Received</span>
            </div>
          </div>

          {/* Stat 3 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm transition-colors duration-300 flex items-center space-x-4">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <MessageSquare size={24} />
            </div>
            <div>
              <span className="text-2xl font-extrabold text-slate-800 dark:text-white block">{stats.totalComments}</span>
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Comments Received</span>
            </div>
          </div>
        </div>

        {/* Stories Management Table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden transition-colors duration-300">
          
          <div className="p-6 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-display font-bold text-slate-800 dark:text-slate-200 text-md">Manage Stories</h3>
          </div>

          {tales.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-4 px-6">Story Title</th>
                    <th className="py-4 px-6">Location</th>
                    <th className="py-4 px-6">Travel Date</th>
                    <th className="py-4 px-6">Category</th>
                    <th className="py-4 px-6 text-center">Likes</th>
                    <th className="py-4 px-6 text-center">Comments</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm text-slate-700 dark:text-slate-300 font-medium">
                  {tales.map((tale) => (
                    <tr key={tale.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                      <td className="py-4 px-6 font-semibold text-slate-800 dark:text-slate-200 truncate max-w-xs">{tale.title}</td>
                      <td className="py-4 px-6">{tale.location}, {tale.country}</td>
                      <td className="py-4 px-6">{new Date(tale.travelDate).toLocaleDateString()}</td>
                      <td className="py-4 px-6">
                        <span className="px-2.5 py-1 text-xs bg-slate-100 dark:bg-slate-800 rounded-full font-bold">
                          {tale.category}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">{tale._count?.likes ?? 0}</td>
                      <td className="py-4 px-6 text-center">{tale._count?.comments ?? 0}</td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end space-x-2.5">
                          <Link
                            to={`/tales/${tale.id}`}
                            className="p-1.5 text-slate-400 hover:text-teal-500 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                            title="View Story"
                          >
                            <Eye size={16} />
                          </Link>
                          <Link
                            to={`/tales/${tale.id}/edit`}
                            className="p-1.5 text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                            title="Edit Story"
                          >
                            <Edit size={16} />
                          </Link>
                          <button
                            onClick={() => handleDeleteTale(tale.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                            title="Delete Story"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <FileText className="mx-auto text-slate-300 mb-3" size={40} />
              <p className="text-slate-500 text-sm font-medium">You haven't written any travel stories yet.</p>
              <Link
                to="/create"
                className="mt-4 inline-flex items-center space-x-1 px-4 py-2.5 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-bold shadow"
              >
                <PlusCircle size={14} />
                <span>Write Your First Tale</span>
              </Link>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default Dashboard;
