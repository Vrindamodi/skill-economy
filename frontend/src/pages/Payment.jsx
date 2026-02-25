import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ShieldCheck, 
  Clock, 
  AlertCircle, 
  CreditCard, 
  Smartphone, 
  Building2, 
  CheckCircle2,
  ChevronRight,
  History
} from 'lucide-react';

const PaymentPage = () => {
  const [activeTab, setActiveTab] = useState('wallet'); // 'wallet' or 'history'
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [amount, setAmount] = useState('');

  // Mock Wallet Data
  const walletData = {
    available: 4500,
    escrow: 1200, // Pending (in escrow)
    totalEarned: 12500,
    totalSpent: 8000
  };

  const transactions = [
    { id: 1, type: 'escrow_lock', title: 'React Mentorship Session', amount: 500, status: 'locked', date: 'Oct 24, 2023' },
    { id: 2, type: 'receive', title: 'UI Design Review', amount: 1425, status: 'completed', date: 'Oct 22, 2023' },
    { id: 3, type: 'withdraw', title: 'Bank Transfer (UPI)', amount: 2000, status: 'completed', date: 'Oct 20, 2023' },
    { id: 4, type: 'refund', title: 'Python Debugging', amount: 300, status: 'refunded', date: 'Oct 18, 2023' },
  ];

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
      initial="hidden" animate="visible" variants={containerVariants}
      className="min-h-screen bg-gradient-to-br from-dark-50 via-white to-blue-50 py-8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <motion.div variants={itemVariants} className="mb-8 flex justify-between items-end">
          <div>
            <h1 className="font-display text-4xl font-bold text-dark-900 mb-2">My Wallet</h1>
            <p className="text-dark-600">Secure payments with outcome-based escrow protection.</p>
          </div>
          <div className="flex gap-3">
             <button 
                onClick={() => setIsTopUpOpen(true)}
                className="px-6 py-2.5 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition flex items-center gap-2 shadow-lg shadow-primary-200"
             >
                <ArrowUpRight className="w-4 h-4" /> Top Up
             </button>
             <button className="px-6 py-2.5 bg-white text-dark-900 border border-dark-200 rounded-xl font-semibold hover:bg-dark-50 transition flex items-center gap-2">
                <ArrowDownLeft className="w-4 h-4" /> Withdraw
             </button>
          </div>
        </motion.div>

        {/* Wallet Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Main Balance Card */}
          <motion.div 
            variants={itemVariants}
            className="md:col-span-2 bg-gradient-to-r from-dark-900 to-dark-800 rounded-2xl p-8 text-white relative overflow-hidden shadow-2xl"
          >
            <div className="relative z-10 flex justify-between">
              <div>
                <p className="text-dark-300 text-sm font-medium mb-1">Available Balance</p>
                <h2 className="text-5xl font-bold mb-6">₹{walletData.available.toLocaleString()}</h2>
                <div className="flex gap-8">
                  <div>
                    <p className="text-dark-400 text-xs mb-1">Total Earned</p>
                    <p className="font-semibold text-green-400">₹{walletData.totalEarned.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-dark-400 text-xs mb-1">Total Spent</p>
                    <p className="font-semibold text-blue-400">₹{walletData.totalSpent.toLocaleString()}</p>
                  </div>
                </div>
              </div>
              <Wallet className="w-16 h-16 text-white/10 absolute right-8 top-8" />
            </div>
            {/* Background Decorative Circles */}
            <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl"></div>
          </motion.div>

          {/* Escrow/Pending Card */}
          <motion.div 
            variants={itemVariants}
            className="bg-white border border-yellow-100 rounded-2xl p-8 shadow-soft flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2 text-yellow-600 mb-4">
                <ShieldCheck className="w-5 h-5" />
                <span className="font-bold text-sm uppercase tracking-wider">Escrow Locked</span>
              </div>
              <h2 className="text-4xl font-bold text-dark-900 mb-2">₹{walletData.escrow.toLocaleString()}</h2>
              <p className="text-dark-500 text-sm leading-relaxed">
                Funds held securely. Released only after successful outcome verification.
              </p>
            </div>
            <div className="mt-6 p-3 bg-yellow-50 rounded-lg flex items-center gap-3">
              <Clock className="w-4 h-4 text-yellow-700 animate-pulse" />
              <span className="text-xs text-yellow-800 font-medium">2 sessions pending release</span>
            </div>
          </motion.div>
        </div>

        {/* Tabs & Content */}
        <div className="bg-white rounded-2xl shadow-soft border border-dark-100 overflow-hidden">
          <div className="flex border-b border-dark-100">
            <button 
              onClick={() => setActiveTab('wallet')}
              className={`px-8 py-4 text-sm font-bold transition-all ${activeTab === 'wallet' ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50/30' : 'text-dark-400 hover:text-dark-600'}`}
            >
              Recent Transactions
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`px-8 py-4 text-sm font-bold transition-all ${activeTab === 'history' ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50/30' : 'text-dark-400 hover:text-dark-600'}`}
            >
              Escrow Details
            </button>
          </div>

          <div className="p-6">
            <AnimatePresence mode="wait">
              {activeTab === 'wallet' ? (
                <motion.div 
                  key="trans" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}
                  className="space-y-4"
                >
                  {transactions.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-4 hover:bg-dark-50 rounded-xl transition group border border-transparent hover:border-dark-100">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-full ${
                          tx.type === 'escrow_lock' ? 'bg-yellow-100 text-yellow-600' :
                          tx.type === 'receive' ? 'bg-green-100 text-green-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>
                          {tx.type === 'escrow_lock' ? <ShieldCheck className="w-5 h-5" /> : <History className="w-5 h-5" />}
                        </div>
                        <div>
                          <h4 className="font-bold text-dark-900">{tx.title}</h4>
                          <p className="text-xs text-dark-500">{tx.date} • <span className="capitalize">{tx.status}</span></p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold ${tx.type === 'receive' ? 'text-green-600' : 'text-dark-900'}`}>
                          {tx.type === 'receive' ? '+' : '-'} ₹{tx.amount}
                        </p>
                        <ChevronRight className="w-4 h-4 text-dark-300 inline-block mt-1 group-hover:translate-x-1 transition" />
                      </div>
                    </div>
                  ))}
                </motion.div>
              ) : (
                <div className="py-12 text-center">
                  <AlertCircle className="w-12 h-12 text-dark-200 mx-auto mb-4" />
                  <p className="text-dark-600">No active disputes or locked sessions.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Top Up Modal (Razorpay Simulation) */}
      <AnimatePresence>
        {isTopUpOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsTopUpOpen(false)}
              className="absolute inset-0 bg-dark-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <h3 className="text-2xl font-bold text-dark-900 mb-2">Add Money</h3>
                <p className="text-dark-500 text-sm mb-6">Enter amount to top up your wallet via Razorpay.</p>
                
                <div className="relative mb-8">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-dark-400">₹</span>
                  <input 
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="500"
                    className="w-full pl-10 pr-4 py-4 bg-dark-50 border-2 border-dark-100 rounded-2xl text-2xl font-bold focus:border-primary-500 focus:ring-0 outline-none transition"
                  />
                </div>

                <div className="space-y-3 mb-8">
                  <p className="text-xs font-bold text-dark-400 uppercase tracking-widest">Select Method</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="flex items-center gap-3 p-3 border border-dark-200 rounded-xl hover:bg-primary-50 hover:border-primary-200 transition">
                      <Smartphone className="w-4 h-4 text-primary-600" /> <span className="text-sm font-medium">UPI</span>
                    </button>
                    <button className="flex items-center gap-3 p-3 border border-dark-200 rounded-xl hover:bg-primary-50 hover:border-primary-200 transition">
                      <CreditCard className="w-4 h-4 text-primary-600" /> <span className="text-sm font-medium">Card</span>
                    </button>
                  </div>
                </div>

                <button 
                  className="w-full py-4 bg-primary-600 text-white rounded-2xl font-bold hover:bg-primary-700 transition shadow-lg shadow-primary-200 flex items-center justify-center gap-2"
                  onClick={() => setIsTopUpOpen(false)}
                >
                  Proceed to Pay ₹{amount || '0'}
                </button>
              </div>
              <div className="bg-dark-50 p-4 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <span className="text-xs text-dark-500 font-medium text-center">SECURE ENCRYPTED TRANSACTION</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PaymentPage;