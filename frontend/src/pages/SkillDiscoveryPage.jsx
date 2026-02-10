import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSkillStore } from '../store';
import { skillsAPI } from '../api';
import { Search, Filter, Star, Users, TrendingUp, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SkillDiscoveryPage = () => {
  const navigate = useNavigate();
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [sortBy, setSortBy] = useState('popular');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchSkills();
    fetchCategories();
  }, [selectedCategory, sortBy]);

  const fetchSkills = async () => {
    try {
      setLoading(true);
      const res = selectedCategory
        ? await skillsAPI.getAllSkills(selectedCategory)
        : await skillsAPI.getPopularSkills();
      setSkills(res.data.skills);
    } catch (error) {
      console.error('Fetch Skills Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await skillsAPI.getCategories();
      setCategories(res.data.categories);
    } catch (error) {
      console.error('Fetch Categories Error:', error);
    }
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.length > 2) {
      try {
        const res = await skillsAPI.searchSkills(query);
        setSkills(res.data.skills);
      } catch (error) {
        console.error('Search Error:', error);
      }
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-gradient-to-br from-dark-50 via-white to-purple-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div variants={itemVariants} className="mb-8">
          <h1 className="font-display text-4xl font-bold text-dark-900 mb-2">
            Discover Skills 🎓
          </h1>
          <p className="text-dark-600">Find experts and learn from the best</p>
        </motion.div>

        {/* Search Bar */}
        <motion.div variants={itemVariants} className="mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-dark-400" />
            <input
              type="text"
              placeholder="Search skills, experts, topics..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border-2 border-dark-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-500 focus:ring-opacity-20 transition text-lg"
            />
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Filters */}
          <motion.div variants={itemVariants} className="lg:col-span-1">
            <div className="sticky top-20 space-y-6">
              {/* Filter Header */}
              <div className="flex items-center justify-between lg:hidden">
                <h3 className="font-bold text-dark-900">Filters</h3>
                <button onClick={() => setShowFilters(!showFilters)}>
                  {showFilters ? <X className="w-5 h-5" /> : <Filter className="w-5 h-5" />}
                </button>
              </div>

              {/* Filters Content */}
              {(showFilters || window.innerWidth >= 1024) && (
                <div className="space-y-6 bg-white rounded-xl p-6 shadow-soft border border-dark-200">
                  {/* Categories */}
                  <div>
                    <h4 className="font-semibold text-dark-900 mb-4">Categories</h4>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      <button
                        onClick={() => setSelectedCategory(null)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition ${
                          !selectedCategory
                            ? 'bg-primary-100 text-primary-700 font-medium'
                            : 'hover:bg-dark-50'
                        }`}
                      >
                        All Skills
                      </button>
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`w-full text-left px-3 py-2 rounded-lg transition ${
                            selectedCategory === cat
                              ? 'bg-primary-100 text-primary-700 font-medium'
                              : 'hover:bg-dark-50'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sort */}
                  <div>
                    <h4 className="font-semibold text-dark-900 mb-4">Sort By</h4>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full px-3 py-2 border border-dark-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="popular">Most Popular</option>
                      <option value="newest">Newest</option>
                      <option value="trending">Trending</option>
                      <option value="rating">Highest Rated</option>
                    </select>
                  </div>

                  {/* Price Range */}
                  <div>
                    <h4 className="font-semibold text-dark-900 mb-4">Budget Range</h4>
                    <input
                      type="range"
                      min="0"
                      max="10000"
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-dark-600 mt-2">
                      <span>₹0</span>
                      <span>₹10,000</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Main Content */}
          <motion.div variants={containerVariants} className="lg:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-64 bg-dark-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : skills.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {skills.map((skill, index) => (
                  <motion.div
                    key={skill.id}
                    variants={itemVariants}
                    whileHover={{ translateY: -8, boxShadow: 'var(--shadow-medium)' }}
                    onClick={() => navigate(`/skills/${skill.id}`)}
                    className="bg-white rounded-xl p-6 border border-dark-200 cursor-pointer transition group"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-bold text-lg text-dark-900 group-hover:text-primary-600 transition">
                          {skill.name}
                        </h3>
                        <p className="text-sm text-dark-600 mt-1">{skill.category}</p>
                      </div>
                      <div className="text-2xl">{skill.icon || '📚'}</div>
                    </div>

                    <p className="text-dark-600 text-sm mb-4 line-clamp-2">
                      {skill.description}
                    </p>

                    <div className="flex items-center space-x-4 pt-4 border-t border-dark-200">
                      <div className="flex items-center space-x-1 text-sm">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-dark-700 font-medium">4.8</span>
                      </div>
                      <div className="flex items-center space-x-1 text-sm">
                        <Users className="w-4 h-4 text-blue-500" />
                        <span className="text-dark-700">{Math.floor(Math.random() * 500)}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-sm">
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        <span className="text-dark-700">Popular</span>
                      </div>
                    </div>

                    <button className="w-full mt-4 px-4 py-2 bg-gradient-hero text-white rounded-lg font-medium hover:shadow-medium transition group-hover:scale-105">
                      Learn More →
                    </button>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-dark-600 text-lg">No skills found</p>
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-4 px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition"
                >
                  Clear Search
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default SkillDiscoveryPage;
