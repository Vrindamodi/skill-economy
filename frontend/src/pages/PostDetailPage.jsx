import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { postsAPI, chatAPI } from '../api';
import { useAuthStore } from '../store';
import { Heart, MessageCircle, Clock, MapPin, User, Send, AlertCircle } from 'lucide-react';

const PostDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingData, setBookingData] = useState({
    session_date: '',
    duration_minutes: 30
  });

  useEffect(() => {
    fetchPostDetail();
  }, [id]);

  const fetchPostDetail = async () => {
    try {
      setLoading(true);
      const res = await postsAPI.getPost(id);
      setPost(res.data.post);
    } catch (error) {
      console.error('Fetch Post Error:', error);
      setError('Failed to load post');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    try {
      await postsAPI.likePost(id);
      setIsLiked(!isLiked);
    } catch (error) {
      console.error('Like Error:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;

    try {
      setSending(true);
      await chatAPI.sendMessage({
        receiver_id: post.user_id,
        post_id: id,
        message
      });
      setMessage('');
    } catch (error) {
      console.error('Send Message Error:', error);
      setError('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleBooking = async () => {
    try {
      setSending(true);
      // In production, create session here
      navigate('/chat');
    } catch (error) {
      console.error('Booking Error:', error);
      setError('Failed to create booking');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-primary-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-dark-600">Loading post...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-50 to-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-dark-900 text-lg mb-4">Post not found</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const isOwnPost = user?.id === post.user_id;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-dark-50 to-white"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Alert */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 flex items-center space-x-3 p-4 bg-red-50 border border-red-200 rounded-lg"
          >
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </motion.div>
        )}

        {/* Post Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-medium border border-dark-200 p-8 mb-8"
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <h1 className="font-display text-4xl font-bold text-dark-900 mb-4">
                {post.title}
              </h1>
              <div className="flex items-center space-x-6 text-dark-600">
                <div className="flex items-center space-x-2">
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                    {post.mode}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-5 h-5" />
                  <span>{post.duration_minutes} minutes</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="w-5 h-5" />
                  <span>{post.city || 'Location'}</span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <p className="font-display text-3xl font-bold text-primary-600 mb-2">
                ₹{post.budget}
              </p>
              <button
                onClick={handleLike}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition ${
                  isLiked
                    ? 'bg-red-100 text-red-600'
                    : 'bg-dark-100 text-dark-600 hover:bg-dark-200'
                }`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                <span>{post.likes_count}</span>
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="py-8 border-y border-dark-200">
            <h2 className="font-bold text-dark-900 mb-4">About this post</h2>
            <p className="text-dark-600 text-lg leading-relaxed">
              {post.description}
            </p>
          </div>

          {/* Poster Info */}
          <div className="mt-8 p-6 bg-gradient-to-br from-primary-50 to-secondary-50 rounded-xl border border-primary-200">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                {post.full_name?.charAt(0)}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-dark-900">{post.full_name}</h3>
                <p className="text-dark-600 text-sm">📍 {post.city}, India</p>
              </div>
              <button className="px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition font-medium">
                View Profile
              </button>
            </div>
          </div>
        </motion.div>

        {/* Action Section */}
        {!isOwnPost && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8"
          >
            {/* Message Section */}
            <div className="bg-white rounded-2xl shadow-medium border border-dark-200 p-6">
              <h3 className="font-bold text-dark-900 mb-4 flex items-center space-x-2">
                <MessageCircle className="w-5 h-5" />
                <span>Send a Message</span>
              </h3>
              <div className="space-y-4">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Hi! I'm interested in this skill. Can we discuss details?"
                  className="w-full p-4 border border-dark-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                  rows="4"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={sending || !message.trim()}
                  className="w-full px-6 py-3 bg-gradient-hero text-white rounded-lg hover:shadow-medium transition disabled:opacity-50 font-medium flex items-center justify-center space-x-2"
                >
                  <Send className="w-5 h-5" />
                  <span>{sending ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </div>

            {/* Booking Section */}
            <div className="bg-white rounded-2xl shadow-medium border border-dark-200 p-6">
              <h3 className="font-bold text-dark-900 mb-4">Book This Session</h3>
              {!showBookingForm ? (
                <button
                  onClick={() => setShowBookingForm(true)}
                  className="w-full px-6 py-3 bg-gradient-hero text-white rounded-lg hover:shadow-medium transition font-medium"
                >
                  Confirm Booking
                </button>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-dark-900 mb-2">
                      Preferred Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      value={bookingData.session_date}
                      onChange={(e) => setBookingData({ ...bookingData, session_date: e.target.value })}
                      className="w-full px-4 py-2 border border-dark-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark-900 mb-2">
                      Duration (minutes)
                    </label>
                    <input
                      type="number"
                      value={bookingData.duration_minutes}
                      onChange={(e) => setBookingData({ ...bookingData, duration_minutes: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border border-dark-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                      min="15"
                      step="15"
                    />
                  </div>
                  <button
                    onClick={handleBooking}
                    disabled={sending || !bookingData.session_date}
                    className="w-full px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition disabled:opacity-50 font-medium"
                  >
                    {sending ? 'Processing...' : 'Confirm & Pay ₹' + post.budget}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          onClick={() => navigate(-1)}
          className="text-primary-600 hover:text-primary-700 font-medium text-sm"
        >
          ← Back
        </motion.button>
      </div>
    </motion.div>
  );
};

export default PostDetailPage;
