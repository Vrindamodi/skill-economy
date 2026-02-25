import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore, useUIStore } from '../store';
import { Menu, X, LogOut, User, Home, BookOpen, MessageSquare, Settings } from 'lucide-react';

const Navigation = () => {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const currentMode = useUIStore((state) => state.currentMode);
  const setMode = useUIStore((state) => state.setMode);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const modes = [
    { id: 'learn', label: '🎓 Learn', icon: BookOpen },
    { id: 'teach', label: '🧠 Teach', icon: BookOpen },
    { id: 'rent', label: '⏱ Rent Skill', icon: BookOpen },
    { id: 'service', label: '🧹 Service', icon: BookOpen },
  ];

  return (
    <>
      {/* Header */}
      <nav className="sticky top-0 z-50 bg-white border-b border-dark-200 shadow-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/dashboard" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-hero rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">⚡</span>
              </div>
              <span className="font-display font-bold text-xl bg-gradient-hero bg-clip-text text-transparent">
                SkillFlow
              </span>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/dashboard" className="text-dark-600 hover:text-primary-600 transition">
                Dashboard
              </Link>
              <Link to="/skills" className="text-dark-600 hover:text-primary-600 transition">
                Explore
              </Link>
              <Link to="/payments" className="text-dark-600 hover:text-primary-600 transition">
                Payments
              </Link>
              <Link to="/capsules" className="text-dark-600 hover:text-primary-600 transition">
                Capsules
              </Link>
              <Link to="/chat" className="relative text-dark-600 hover:text-primary-600 transition">
                <MessageSquare className="w-5 h-5" />
              </Link>
              <Link to="/profile" className="text-dark-600 hover:text-primary-600 transition">
                <User className="w-5 h-5" />
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm">Logout</span>
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 hover:bg-dark-100 rounded-lg transition"
            >
              {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mode Switcher */}
      {/* <div className="hidden md:block bg-dark-50 border-b border-dark-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-2 overflow-x-auto py-2">
            {modes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => setMode(mode.id)}
                className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
                  currentMode === mode.id
                    ? 'bg-primary-500 text-white shadow-medium'
                    : 'bg-white text-dark-600 hover:bg-dark-100'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div> */}

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black bg-opacity-50">
          <div className="fixed left-0 top-0 bottom-0 w-64 bg-white shadow-hard p-4 overflow-y-auto">
            <div className="space-y-4">
              {modes.map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => {
                    setMode(mode.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 rounded-lg transition ${
                    currentMode === mode.id
                      ? 'bg-primary-500 text-white'
                      : 'bg-dark-100 text-dark-900'
                  }`}
                >
                  {mode.label}
                </button>
              ))}

              <hr className="my-4" />

              <Link to="/dashboard" className="block px-4 py-2 text-dark-600 hover:bg-dark-100 rounded-lg">
                Dashboard
              </Link>
              <Link to="/skills" className="block px-4 py-2 text-dark-600 hover:bg-dark-100 rounded-lg">
                Skills
              </Link>
              <Link to="/chat" className="block px-4 py-2 text-dark-600 hover:bg-dark-100 rounded-lg">
                Messages
              </Link>
              <Link to="/profile" className="block px-4 py-2 text-dark-600 hover:bg-dark-100 rounded-lg">
                Profile
              </Link>

              <hr className="my-4" />

              <button
                onClick={() => {
                  handleLogout();
                  setSidebarOpen(false);
                }}
                className="w-full flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navigation;
