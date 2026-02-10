import { create } from 'zustand';

// auth: login, logout, updateuser, 
export const useAuthStore = create((set) => ({
  token: localStorage.getItem('token') || null,
  userId: localStorage.getItem('userId') || null,
  user: JSON.parse(localStorage.getItem('user')) || null,
  isAuthenticated: !!localStorage.getItem('token'),

  login: (token, userId, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('userId', userId);
    localStorage.setItem('user', JSON.stringify(user));
    set({
      token,
      userId,
      user,
      isAuthenticated: true
    });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('user');
    set({
      token: null,
      userId: null,
      user: null,
      isAuthenticated: false
    });
  },

  updateUser: (user) => {
    localStorage.setItem('user', JSON.stringify(user));
    set({ user });
  }
}));


// ui: setmode, togglesidebar, settheme
export const useUIStore = create((set) => ({
  currentMode: localStorage.getItem('currentMode') || 'learn',
  sidebarOpen: true,
  theme: localStorage.getItem('theme') || 'light',

  setMode: (mode) => {
    localStorage.setItem('currentMode', mode);
    set({ currentMode: mode });
  },

  toggleSidebar: () => set((state) => ({
    sidebarOpen: !state.sidebarOpen
  })),

  setTheme: (theme) => {
    localStorage.setItem('theme', theme);
    set({ theme });
  }
}));

// skill: setskill, setuserskill, setselectedskill, setloading
export const useSkillStore = create((set) => ({
  skills: [],
  userSkills: [],
  selectedSkill: null,
  loading: false,

  setSkills: (skills) => set({ skills }),
  setUserSkills: (userSkills) => set({ userSkills }),
  setSelectedSkill: (skill) => set({ selectedSkill: skill }),
  setLoading: (loading) => set({ loading })
}));


// poat: set post, mypost, selectedpost, setloading
export const usePostStore = create((set) => ({
  posts: [],
  myPosts: [],
  selectedPost: null,
  loading: false,

  setPosts: (posts) => set({ posts }),
  setMyPosts: (myPosts) => set({ myPosts }),
  setSelectedPost: (post) => set({ selectedPost: post }),
  setLoading: (loading) => set({ loading })
}));

// chat: setconvo, setcurrentconversation, setmessage, addmessage, unreadcount
export const useChatStore = create((set) => ({
  conversations: [],
  currentConversation: null,
  messages: [],
  unreadCount: 0,

  setConversations: (conversations) => set({ conversations }),
  setCurrentConversation: (conversation) => set({ currentConversation: conversation }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message]
  })),
  setUnreadCount: (count) => set({ unreadCount: count })
}));

// notification: addnotification, removenotification, clearnotification
export const useNotificationStore = create((set) => ({
  notifications: [],

  addNotification: (notification) => set((state) => ({
    notifications: [...state.notifications, {
      id: Date.now(),
      ...notification
    }]
  })),

  removeNotification: (id) => set((state) => ({
    notifications: state.notifications.filter(n => n.id !== id)
  })),

  clearNotifications: () => set({ notifications: [] })
}));
