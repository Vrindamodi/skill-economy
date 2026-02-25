import axios from 'axios';
import { useAuthStore } from './store';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 60000
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/users/register', data),
  login: (data) => api.post('/users/login', data),
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
};

// User Skills APIs
export const skillsAPI = {
  getAllSkills: (category = null) => {
    const url = category ? `/skills/category/${category}` : '/skills/all';
    return api.get(url);
  },
  getSkill: (id) => api.get(`/skills/${id}`),
  searchSkills: (query) => api.get(`/skills/search/${query}`),
  getPopularSkills: () => api.get('/skills/popular/trending'),
  getCategories: () => api.get('/skills/categories/all'),
  getMySkills: () => api.get('/users/my-skills'),
  addSkill: (data) => api.post('/users/my-skills', data),
};

// Posts APIs
export const postsAPI = {
  getAllPosts: (params = {}) => api.get('/posts/all', { params }),
  getPost: (id) => api.get(`/posts/${id}`),
  getMyPosts: () => api.get('/posts/my-posts'),
  createPost: (data) => api.post('/posts', data),
  updatePost: (id, data) => api.put(`/posts/${id}`, data),
  deletePost: (id) => api.delete(`/posts/${id}`),
  likePost: (id) => api.post(`/posts/${id}/like`),
  bookmarkPost: (id) => api.post(`/posts/${id}/bookmark`),
};

// Chat APIs
export const chatAPI = {
  sendMessage: (data) => api.post('/chat/send', data),
  getConversation: (userId) => api.get(`/chat/conversation/${userId}`),
  getConversations: () => api.get('/chat/conversations/all'),
  getUnreadCount: () => api.get('/chat/unread/count'),
  markAsRead: (userId) => api.post(`/chat/mark-read/${userId}`),
  sendSessionIntent: (data) => api.post('/chat/session-intent', data),
};

// Wallet APIs
export const walletAPI = {
  getWallet: () => api.get('/users/wallet'),
};

// AI Assistant APIs
export const aiAPI = {
  getRecommendations: (data) => api.post('/ai/recommend', data),
  analyzeGap: (data) => api.post('/ai/gap-analysis', data),
  getChatReply: (userMessage, history) => api.post('/ai/chat', { 
    userMessage, 
    conversationHistory: history 
  }),
  validateSession: (data) => api.post('/ai/validate-outcome', data),
  matchProvider: (data) => api.post('/ai/match-provider', data),
};

export default api;
