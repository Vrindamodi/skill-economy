import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store';
import { postsAPI } from '../api';
import {
  TrendingUp, BookOpen, MessageSquare, Wallet, Award,
  Clock, Users, ArrowRight, Zap, MapPin, Briefcase, GraduationCap
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// 1. Define the available modes based on your spec
const MODES = {
  LEARN: { id: 'LEARN', label: 'Learn', icon: GraduationCap, theme: 'from-blue-600 to-indigo-600', light: 'bg-blue-50', text: 'text-blue-600' },
  TEACH: { id: 'TEACH', label: 'Teach', icon: BookOpen, theme: 'from-emerald-600 to-teal-600', light: 'bg-emerald-50', text: 'text-emerald-600' },
  RENT: { id: 'RENT', label: 'Rent a Skill', icon: Zap, theme: 'from-purple-600 to-pink-600', light: 'bg-purple-50', text: 'text-purple-600' },
  LOCAL: { id: 'LOCAL', label: 'Local Service', icon: MapPin, theme: 'from-orange-600 to-red-600', light: 'bg-orange-50', text: 'text-orange-600' },
};

const DashboardPage = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [currentMode, setCurrentMode] = useState(MODES.LEARN);
  const [stats, setStats] = useState({ earnings: 0, sessions: 0, capsules: 0, activeRequests: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchModeData();
  }, [currentMode]);

  const fetchModeData = async () => {
    setLoading(true);
    // In a real app, you'd call an API like: dashboardAPI.getStats(currentMode.id)
    setTimeout(() => {
      setStats({
        earnings: currentMode.id === 'LEARN' ? 0 : Math.floor(Math.random() * 20000),
        sessions: Math.floor(Math.random() * 15),
        capsules: Math.floor(Math.random() * 8),
        activeRequests: Math.floor(Math.random() * 5),
      });
      setLoading(false);
    }, 500);
  };



  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      {/* 2. MODE SWITCHER BAR */}
      <div className="bg-white border-b sticky top-0 z-30 px-4 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex gap-2 overflow-x-auto no-scrollbar">
          {Object.values(MODES).map((mode) => (
            <button
              key={mode.id}
              onClick={() => setCurrentMode(mode)}
              className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap
                ${currentMode.id === mode.id
                  ? `${mode.theme} shadow-lg scale-105`
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
            >
              <mode.icon className="w-4 h-4" />
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 3. DYNAMIC HEADER */}
        <div className="mb-10 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-black text-slate-900">
              {currentMode.id === 'LEARN' ? "What's next on your path?" : "Ready to earn?"}
            </h1>
            <p className="text-slate-500">Currently in <span className={`font-bold ${currentMode.text}`}>{currentMode.label} Mode</span></p>
          </div>
          <div className="hidden md:block">
            <div className="flex items-center gap-2 bg-white p-2 rounded-xl border shadow-sm">
              <div className="w-10 h-10 rounded-full bg-slate-200" />
              <div>
                <p className="text-xs font-bold text-slate-400">TRUST ENGINE</p>
                <p className="text-sm font-black text-slate-900">Level 4 (98%)</p>
              </div>
            </div>
          </div>
        </div>

        {/* 4. MODE-SPECIFIC STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <StatCard icon={Wallet} label="Earnings" value={`₹${stats.earnings}`} active={currentMode.id !== 'LEARN'} />
          <StatCard icon={Award} label="Skill Capsules" value={stats.capsules} active={true} />
          <StatCard icon={Clock} label="Live Sessions" value={stats.sessions} active={true} />
          <StatCard icon={MessageSquare} label="Requests" value={stats.activeRequests} active={true} />
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12 py-8">

          {/* Dynamic Action: Find Mentor / Post Service */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              if (currentMode.id === 'LEARN') {
                navigate('/skills');
              } else {
                navigate('/create');
              }
            }}
            className={`bg-gradient-to-br ${currentMode.theme} p-8 rounded-[2rem] text-white relative overflow-hidden group cursor-pointer shadow-xl`}
          >
            <div className="relative z-10">
              <h3 className="text-3xl font-black mb-2">
                {currentMode.id === 'LEARN' ? "Find a Mentor" : "Post a Service"}
              </h3>
              <p className="text-white/80 text-sm mb-6 max-w-[240px]">
                {currentMode.id === 'LEARN'
                  ? "Browse top-rated experts and master new skills."
                  : "List your micro-skills and start earning today."}
              </p>
              <div className="flex items-center gap-2 font-bold text-sm">
                Get Started <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
              </div>
            </div>
            {/* Large Decorative Icon */}
            <currentMode.icon className="absolute -bottom-4 -right-4 w-32 h-32 text-white/10 group-hover:scale-110 transition-transform" />
          </motion.div>

          {/* AI Skill Gap Navigator Action */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/navigator')}
            className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-[2rem] text-white relative overflow-hidden group cursor-pointer shadow-xl"
          >
            <div className="relative z-10">
              <h3 className="text-3xl font-black mb-2 flex items-center gap-2">
                Skill Gap Navigator <Zap className="w-5 h-5 text-yellow-400" />
              </h3>
              <p className="text-white/80 text-sm mb-6 max-w-[240px]">
                Let AI calculate your fastest path to ₹50,000/month.
              </p>
              <div className="flex items-center gap-2 font-bold text-sm">
                View Roadmap <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
              </div>
            </div>
            <TrendingUp className="absolute -bottom-4 -right-4 w-32 h-32 text-white/10 group-hover:scale-110 transition-transform" />
          </motion.div>

        </div>
        {/* 6. RECENT ACTIVITY TABLE */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b flex justify-between items-center">
            <h3 className="font-black text-xl">Recent {currentMode.label} Activity</h3>
            <button className="text-sm font-bold text-slate-400 hover:text-slate-900">View All</button>
          </div>
          <div className="p-0">
            {loading ? (
              <div className="p-10 text-center animate-pulse text-slate-400">Loading your {currentMode.id} history...</div>
            ) : (
              <div className="divide-y">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl ${currentMode.light} flex items-center justify-center`}>
                        <currentMode.icon className={`w-6 h-6 ${currentMode.text}`} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">Advanced Web Scraping</p>
                        <p className="text-xs text-slate-500">Session ID: #SK-9920 • 2 days ago</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-slate-900">{currentMode.id === 'LEARN' ? '- ₹1200' : '+ ₹1200'}</p>
                      <span className="text-[10px] font-black uppercase px-2 py-1 bg-green-100 text-green-700 rounded-md">Completed</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Sub-components for cleaner code
const StatCard = ({ icon: Icon, label, value, active }) => (
  <div className={`bg-white p-5 rounded-3xl border border-slate-200 shadow-sm ${!active && 'opacity-30'}`}>
    <Icon className="w-6 h-6 text-slate-400 mb-3" />
    <p className="text-xs font-bold text-slate-500 uppercase tracking-tight">{label}</p>
    <p className="text-2xl font-black text-slate-900">{active ? value : '--'}</p>
  </div>
);

const ActionCard = ({ title, desc, theme, icon: Icon }) => (
  <div className={`bg-gradient-to-br ${theme} p-8 rounded-[2rem] text-white relative overflow-hidden group cursor-pointer`}>
    <div className="relative z-10">
      <h3 className="text-2xl font-black mb-2">{title}</h3>
      <p className="text-white/80 text-sm mb-6 max-w-[200px]">{desc}</p>
      <div className="flex items-center gap-2 font-bold text-sm">
        Start Now <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
      </div>
    </div>
    <Icon className="absolute -bottom-4 -right-4 w-32 h-32 text-white/10 group-hover:scale-110 transition-transform" />
  </div>
);

export default DashboardPage;