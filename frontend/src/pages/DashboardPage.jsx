import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore, usePostStore } from '../store';
import { postsAPI, skillsAPI, walletAPI } from '../api';
import { TrendingUp, BookOpen, MessageSquare, Wallet, Award, Clock, Users, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DashboardPage = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [stats, setStats] = useState({
    earnings: 0,
    sessionsCompleted: 0,
    skillCount: 0,
    followers: 0
  });
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch user posts
      const postsRes = await postsAPI.getMyPosts();
      setPosts(postsRes.data.posts.slice(0, 5));

      // Simulate stats (would come from API)
      setStats({
        earnings: Math.floor(Math.random() * 50000),
        sessionsCompleted: Math.floor(Math.random() * 50),
        skillCount: Math.floor(Math.random() * 20),
        followers: Math.floor(Math.random() * 500)
      });
    } catch (error) {
      console.error('Dashboard Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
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
      className="min-h-screen bg-gradient-to-br from-dark-50 via-white to-blue-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <motion.div variants={itemVariants} className="mb-12">
          <h1 className="font-display text-4xl font-bold text-dark-900 mb-2">
            Welcome back, {user?.full_name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-dark-600">Track your skills, earnings, and sessions</p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          variants={containerVariants}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
        >
          {[
            { icon: Wallet, label: 'Total Earned', value: `₹${stats.earnings}`, color: 'text-green-600', bg: 'bg-green-50' },
            { icon: Award, label: 'Skills Mastered', value: stats.skillCount, color: 'text-blue-600', bg: 'bg-blue-50' },
            { icon: Clock, label: 'Sessions Done', value: stats.sessionsCompleted, color: 'text-purple-600', bg: 'bg-purple-50' },
            { icon: Users, label: 'Followers', value: stats.followers, color: 'text-orange-600', bg: 'bg-orange-50' },
          ].map((stat, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ translateY: -5 }}
              className={`${stat.bg} rounded-xl p-6 border border-dark-200 hover:shadow-medium transition`}
            >
              <stat.icon className={`w-8 h-8 ${stat.color} mb-3`} />
              <p className="text-dark-600 text-sm mb-2">{stat.label}</p>
              <p className="font-display text-3xl font-bold text-dark-900">{stat.value}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { title: 'Create Skill Post', desc: 'Offer your expertise', color: 'from-primary-500 to-primary-600' },
            { title: 'Browse Skills', desc: 'Learn something new', color: 'from-secondary-500 to-secondary-600' },
            { title: 'My Messages', desc: 'Check conversations', color: 'from-accent-500 to-accent-600' },
          ].map((action, index) => (
            <motion.button
              key={index}
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              onClick={() => {
                if (index === 0) navigate('/posts');
                else if (index === 1) navigate('/skills');
                else navigate('/chat');
              }}
              className={`bg-gradient-to-br ${action.color} text-white rounded-xl p-6 text-left hover:shadow-medium transition group`}
            >
              <h3 className="font-bold text-lg mb-1">{action.title}</h3>
              <p className="text-sm opacity-90 mb-4">{action.desc}</p>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition" />
            </motion.button>
          ))}
        </motion.div>

        {/* Recent Activity */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-soft border border-dark-200 p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-bold text-dark-900">Recent Activity</h2>
            <button
              onClick={() => navigate('/posts')}
              className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center space-x-2"
            >
              <span>View all</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-dark-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : posts.length > 0 ? (
            <div className="space-y-4">
              {posts.map((post, index) => (
                <motion.div
                  key={post.id}
                  variants={itemVariants}
                  whileHover={{ backgroundColor: '#f9fafb' }}
                  onClick={() => navigate(`/posts/${post.id}`)}
                  className="p-4 border border-dark-200 rounded-lg hover:shadow-soft transition cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-dark-900">{post.title}</h3>
                      <p className="text-sm text-dark-600 mt-1">{post.description.substring(0, 100)}...</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      post.mode === 'learn' ? 'bg-blue-100 text-blue-700' :
                      post.mode === 'teach' ? 'bg-green-100 text-green-700' :
                      'bg-purple-100 text-purple-700'
                    }`}>
                      {post.mode}
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 mt-3 text-sm text-dark-500">
                    <span>💰 ₹{post.budget}</span>
                    <span>⏱️ {post.duration_minutes} mins</span>
                    <span>❤️ {post.likes_count} likes</span>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BookOpen className="w-12 h-12 text-dark-300 mx-auto mb-4" />
              <p className="text-dark-600">No activity yet</p>
              <button
                onClick={() => navigate('/posts')}
                className="mt-4 px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition"
              >
                Create Your First Post
              </button>
            </div>
          )}
        </motion.div>

        {/* Weekly Earnings Chart (Placeholder) */}
        <motion.div variants={itemVariants} className="mt-12 bg-white rounded-xl shadow-soft border border-dark-200 p-8">
          <h2 className="font-display text-2xl font-bold text-dark-900 mb-6">This Week's Earnings</h2>
          <div className="h-64 bg-gradient-to-b from-primary-50 to-transparent rounded-lg flex items-end justify-around px-6">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
              <div key={day} className="flex flex-col items-center space-y-2">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.random() * 100 + 20}%` }}
                  transition={{ delay: index * 0.1 }}
                  className="w-8 bg-gradient-hero rounded-t-lg"
                />
                <span className="text-xs text-dark-600">{day}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default DashboardPage;
