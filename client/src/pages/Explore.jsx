import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, MapPin, Grid, Map, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import TaleCard from '../components/TaleCard';
import LeafletMap from '../components/LeafletMap';

const categories = ['Adventure', 'Beach', 'Cultural', 'Food', 'RoadTrip', 'Nature', 'CityBreak'];

const Explore = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Parse search params from URL
  const queryParams = new URLSearchParams(location.search);
  const searchParam = queryParams.get('search') || '';

  const [tales, setTales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParam);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'map'

  // Refetch when filters or page changes
  useEffect(() => {
    const fetchTales = async () => {
      setLoading(true);
      try {
        const response = await axios.get((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/tales', {
          params: {
            search: searchParam,
            category: selectedCategory,
            country: countryFilter,
            page,
            limit: 9,
          },
        });
        setTales(response.data.tales);
        setTotalPages(response.data.pagination.pages);
      } catch (error) {
        console.error('Error fetching tales:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTales();
  }, [searchParam, selectedCategory, countryFilter, page]);

  // Synchronize local search state with url search parameter changes
  useEffect(() => {
    setSearch(searchParam);
  }, [searchParam]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    navigate(`/explore?search=${encodeURIComponent(search)}`);
  };

  const handleCategorySelect = (cat) => {
    setPage(1);
    setSelectedCategory(selectedCategory === cat ? '' : cat);
  };

  const handleClearFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setCountryFilter('');
    setPage(1);
    navigate('/explore');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-16 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header and Toggle */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="font-display font-black text-3xl text-slate-850 dark:text-white tracking-tight">
              Explore Stories
            </h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">
              Discover adventures and experiences written by fellow travelers
            </p>
          </div>

          {/* Toggle View */}
          <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1.5 rounded-xl shadow-sm mt-4 md:mt-0 transition-colors">
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                viewMode === 'grid'
                   ? 'bg-teal-500 text-white shadow-sm'
                   : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Grid size={16} />
              <span>Grid View</span>
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                viewMode === 'map'
                  ? 'bg-teal-500 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Map size={16} />
              <span>Map View</span>
            </button>
          </div>
        </div>

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Sidebar Filters */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm transition-colors duration-300">
              
              <div className="flex items-center justify-between mb-5">
                <span className="font-display font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
                  <Filter size={16} className="text-teal-500" />
                  <span>Filters</span>
                </span>
                <button
                  onClick={handleClearFilters}
                  className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline"
                >
                  Clear All
                </button>
              </div>

              {/* Search Bar */}
              <form onSubmit={handleSearchSubmit} className="mb-6">
                <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider block mb-2">
                  Keywords
                </label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    placeholder="Search destination..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-teal-500 dark:focus:border-teal-500 text-slate-800 dark:text-white placeholder-slate-400 text-sm font-medium transition-colors"
                  />
                  <button type="submit" className="absolute right-3 text-slate-400 hover:text-teal-500">
                    <Search size={16} />
                  </button>
                </div>
              </form>

              {/* Country filter */}
              <div className="mb-6">
                <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider block mb-2">
                  Country
                </label>
                <input
                  type="text"
                  placeholder="e.g. Italy, Japan..."
                  value={countryFilter}
                  onChange={(e) => {
                    setPage(1);
                    setCountryFilter(e.target.value);
                  }}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-teal-500 dark:focus:border-teal-500 text-slate-800 dark:text-white placeholder-slate-400 text-sm font-medium transition-colors"
                />
              </div>

              {/* Category tags checklist */}
              <div>
                <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider block mb-3">
                  Categories
                </label>
                <div className="flex flex-wrap lg:flex-col gap-2">
                  {categories.map((cat) => {
                    const isSelected = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => handleCategorySelect(cat)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold text-left transition-all ${
                          isSelected
                            ? 'bg-teal-500 text-white shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          </div>

          {/* Results Grid / Map Canvas */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="bg-white dark:bg-slate-900 rounded-2xl h-80 animate-pulse border border-slate-150 dark:border-slate-800" />
                ))}
              </div>
            ) : viewMode === 'grid' ? (
              <>
                {tales.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tales.map((tale) => (
                      <TaleCard
                        key={tale.id}
                        tale={tale}
                        onLikeToggle={(id, liked, count) => {
                          setTales(prev => prev.map(t => t.id === id ? { ...t, likes: liked ? [{userId: 'user'}] : [], _count: { ...t._count, likes: count } } : t));
                        }}
                        onFavoriteToggle={(id, favorited) => {
                          setTales(prev => prev.map(t => t.id === id ? { ...t, favorites: favorited ? [{userId: 'user'}] : [] } : t));
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800">
                    <MapPin className="mx-auto text-slate-400 dark:text-slate-600 mb-3" size={40} />
                    <h3 className="font-display font-bold text-slate-800 dark:text-slate-200">No Stories Found</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Try refining your filter queries or keywords</p>
                  </div>
                )}

                {/* Pagination footer */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center space-x-2.5 mt-10">
                    <button
                      onClick={() => setPage(p => Math.max(p - 1, 1))}
                      disabled={page === 1}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-50 text-slate-600 dark:text-slate-400 transition-all"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <span className="text-sm font-semibold text-slate-500">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                      disabled={page === totalPages}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-50 text-slate-600 dark:text-slate-400 transition-all"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            ) : (
              /* Map View Canvas */
              <div className="h-[600px] w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-lg bg-white dark:bg-slate-900 p-2">
                <LeafletMap
                  locationName={searchParam || 'Europe'} // Center on search location, else generic Europe/Middle Earth
                  height="580px"
                  interactive={true}
                  // We map markers inside useEffect directly or let the map handle location name
                />
                {/* Visual Info Panel */}
                <div className="mt-3 text-center text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  Interactive travel map showing search results (powered by OpenStreetMap)
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
};

export default Explore;
