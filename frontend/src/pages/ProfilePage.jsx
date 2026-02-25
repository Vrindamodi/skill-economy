import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store';
import { authAPI, skillsAPI } from '../api';
import { Camera, Edit2, Save, X, Star, Award, TrendingUp, Plus, Check } from 'lucide-react';

const ProfilePage = () => {
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const logout = useAuthStore((state) => state.logout);

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    age: user?.age || '',
    city: user?.city || '',
    locality: user?.locality || '',
    gender: user?.gender || '',
    work_preference: user?.work_preference || ''
  });

  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [showAddSkill, setShowAddSkill] = useState(false);

  useEffect(() => {
    fetchProfile();
    fetchSkills();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await authAPI.getProfile();
      setProfile(res.data.user);
    } catch (error) {
      console.error('Fetch Profile Error:', error);
    }
  };

  const fetchSkills = async () => {
    try {
      const res = await skillsAPI.getMySkills();
      setSkills(res.data.skills);
    } catch (error) {
      console.error('Fetch Skills Error:', error);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      await authAPI.updateProfile(formData);
      updateUser({ ...profile, ...formData });
      setIsEditing(false);
    } catch (error) {
      console.error('Save Profile Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header Card */}
        <motion.div
          variants={itemVariants}
          className="bg-white rounded-2xl shadow-medium border border-dark-200 overflow-hidden mb-8"
        >
          {/* Background */}
          <div className="h-32 bg-gradient-hero" />

          {/* Profile Content */}
          <div className="px-8 py-8 -mt-16 relative">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-6">
              <div className="flex items-end space-x-6">
                {/* Avatar */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="w-32 h-32 rounded-xl mt-4 bg-gradient-hero border-4 border-white shadow-medium flex items-center justify-center text-white text-4xl font-bold cursor-pointer relative group"
                >
                  {user?.full_name?.charAt(0)}
                  <div className="absolute inset-0 bg-black bg-opacity-50 rounded-xl opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                    <Camera className="w-6 h-6 text-white" />
                  </div>
                </motion.div>

                <div className="pb-2">
                  <h1 className="font-display text-3xl font-bold text-dark-900 mb-1">
                    {user?.full_name}
                  </h1>
                  <p className="text-dark-600 mb-3">📍 {user?.city}, {user?.locality}</p>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      <span className="font-semibold text-dark-900">4.8</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Award className="w-5 h-5 text-blue-500" />
                      <span className="font-semibold text-dark-900">{skills.length} Skills</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3 mt-6 sm:mt-0">
                <button
                  onClick={() => {
                    if (isEditing) {
                      handleSaveProfile();
                    } else {
                      setIsEditing(true);
                    }
                  }}
                  disabled={loading}
                  className="flex items-center space-x-2 px-6 py-2.5 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition disabled:opacity-50"
                >
                  {isEditing ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>{loading ? 'Saving...' : 'Save'}</span>
                    </>
                  ) : (
                    <>
                      <Edit2 className="w-5 h-5" />
                      <span>Edit</span>
                    </>
                  )}
                </button>
                {isEditing && (
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex items-center space-x-2 px-6 py-2.5 border border-dark-200 text-dark-600 rounded-lg hover:bg-dark-50 transition"
                  >
                    <X className="w-5 h-5" />
                    <span>Cancel</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Edit Form */}
        {isEditing && (
          <motion.div
            variants={itemVariants}
            className="bg-white rounded-2xl shadow-medium border border-dark-200 p-8 mb-8"
          >
            <h2 className="font-bold text-2xl text-dark-900 mb-6">Edit Profile</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-dark-900 mb-2">Full Name</label>
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-dark-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-900 mb-2">Age</label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  className="w-full px-4 py-2.5 border border-dark-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-900 mb-2">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-4 py-2.5 border border-dark-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-900 mb-2">Locality</label>
                <input
                  type="text"
                  value={formData.locality}
                  onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                  className="w-full px-4 py-2.5 border border-dark-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-900 mb-2">Gender</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-4 py-2.5 border border-dark-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-900 mb-2">Work Preference</label>
                <select
                  value={formData.work_preference}
                  onChange={(e) => setFormData({ ...formData, work_preference: e.target.value })}
                  className="w-full px-4 py-2.5 border border-dark-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select</option>
                  <option value="online">Online</option>
                  <option value="offline">Offline</option>
                  <option value="both">Both</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}

        {/* Skills Section */}
        <motion.div
          variants={itemVariants}
          className="bg-white rounded-2xl shadow-medium border border-dark-200 p-8 mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-bold text-dark-900">My Skills</h2>
            <button
              onClick={() => setShowAddSkill(!showAddSkill)}
              className="flex items-center space-x-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition"
            >
              <Plus className="w-5 h-5" />
              <span>Add Skill</span>
            </button>
          </div>

          {showAddSkill && (
            <div className="mb-6 p-4 border border-primary-200 bg-primary-50 rounded-lg">
              <p className="text-dark-600 text-sm">Add skill functionality coming soon!</p>
            </div>
          )}

          {skills.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {skills.map((skill) => (
                <motion.div
                  key={skill.id}
                  whileHover={{ translateY: -4 }}
                  className="p-4 border border-dark-200 rounded-lg hover:shadow-soft transition"
                >
                  <h3 className="font-semibold text-dark-900">{skill.name}</h3>
                  <p className="text-sm text-dark-600 mt-1">{skill.category}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                      {skill.skill_level}
                    </span>
                    <span className="text-xs text-dark-600">
                      {skill.is_teaching ? '👨‍🏫 Teaching' : '👨‍🎓 Learning'}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-dark-600">
              <p>No skills added yet</p>
            </div>
          )}
        </motion.div>

        {/* Danger Zone */}
        <motion.div
          variants={itemVariants}
          className="bg-red-50 rounded-2xl border border-red-200 p-8"
        >
          <h2 className="font-bold text-lg text-red-900 mb-4">Danger Zone</h2>
          <button
            onClick={handleLogout}
            className="px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
          >
            Logout
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ProfilePage;
