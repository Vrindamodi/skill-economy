import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Users, TrendingUp, Shield, Code, Briefcase } from 'lucide-react';

const LandingPage = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
  };

  const features = [
    {
      icon: Zap,
      title: 'Micro-Skills Economy',
      description: 'Learn, teach, and earn in minutes. No long-term commitments.'
    },
    {
      icon: Users,
      title: 'Smart Matching',
      description: 'AI-powered skill matching based on your needs and location.'
    },
    {
      icon: TrendingUp,
      title: 'Career Growth',
      description: 'Track progress with Skill Capsules. Build your credential portfolio.'
    },
    {
      icon: Shield,
      title: 'Secure & Verified',
      description: 'OTP verification, escrow payments, and dispute resolution.'
    },
    {
      icon: Code,
      title: 'Skill DNA',
      description: 'Automatic micro-skill mapping and confidence tracking.'
    },
    {
      icon: Briefcase,
      title: 'Multiple Modes',
      description: 'Learn, Teach, Rent skills, or offer local services.'
    },
  ];

  return (
    <div className="w-full overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-dark-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-hero rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">⚡</span>
              </div>
              <span className="font-display font-bold text-xl bg-gradient-hero bg-clip-text text-transparent">
                SkillFlow
              </span>
            </Link>
            <div className="flex items-center space-x-4">
              <Link to="/login" className="text-dark-600 hover:text-primary-600 transition">
                Login
              </Link>
              <Link
                to="/register"
                className="px-6 py-2 bg-gradient-hero text-white rounded-lg hover:shadow-medium transition"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <motion.section
        className="relative min-h-screen pt-20 bg-gradient-to-br from-white via-blue-50 to-purple-50 overflow-hidden"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-hero rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div variants={itemVariants} className="text-center">
            <h1 className="font-display text-5xl md:text-7xl font-bold text-dark-900 mb-6">
              The Skill Economy<br />
              <span className="bg-gradient-hero bg-clip-text text-transparent">Redefined</span>
            </h1>
            <p className="text-xl text-dark-600 mb-8 max-w-2xl mx-auto">
              Learn, teach, rent skills, and earn in minutes. No intermediaries. No long contracts. Just pure skill exchange.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link
                to="/register"
                className="px-8 py-4 bg-gradient-hero text-white rounded-xl font-semibold hover:shadow-glow transition transform hover:scale-105"
              >
                Start Earning Today
              </Link>
              <Link
                to="/login"
                className="px-8 py-4 border-2 border-primary-500 text-primary-600 rounded-xl font-semibold hover:bg-primary-50 transition"
              >
                Already Registered?
              </Link>
            </div>

            {/* Stats */}
            <motion.div
              variants={itemVariants}
              className="grid grid-cols-3 gap-8 max-w-2xl mx-auto text-center"
            >
              <div>
                <div className="text-3xl font-bold text-primary-600">10K+</div>
                <div className="text-sm text-dark-600">Active Skills</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-secondary-600">50K+</div>
                <div className="text-sm text-dark-600">Users</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-accent-600">₹10Cr+</div>
                <div className="text-sm text-dark-600">Exchanged</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      {/* Features Section */}
      <motion.section
        className="py-20 bg-white"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            variants={itemVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="font-display text-4xl font-bold text-dark-900 mb-4">
              Why SkillFlow?
            </h2>
            <p className="text-lg text-dark-600">
              A platform designed for the skill economy, not freelancing.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="p-6 rounded-xl bg-gradient-card hover:shadow-medium transition"
              >
                <feature.icon className="w-12 h-12 text-primary-600 mb-4" />
                <h3 className="font-bold text-lg text-dark-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-dark-600">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* How It Works */}
      <motion.section
        className="py-20 bg-dark-50"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-4xl font-bold text-center text-dark-900 mb-16">
            How It Works
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '1', title: 'Create Profile', desc: 'Add your skills and goals' },
              { step: '2', title: 'Find Match', desc: 'AI finds the perfect match' },
              { step: '3', title: 'Chat & Confirm', desc: 'Discuss via encrypted chat' },
              { step: '4', title: 'Earn & Learn', desc: 'Complete session, get paid' },
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="bg-white p-8 rounded-xl text-center">
                  <div className="w-12 h-12 bg-gradient-hero text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                    {item.step}
                  </div>
                  <h3 className="font-bold text-lg text-dark-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-dark-600">{item.desc}</p>
                </div>
                {index < 3 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-hero" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section
        className="py-20 bg-gradient-hero relative overflow-hidden"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-gradient-to-br from-white to-transparent" />
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-4xl font-bold text-white mb-6">
            Ready to Transform Your Skills into Income?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands earning from their expertise today.
          </p>
          <Link
            to="/register"
            className="inline-block px-8 py-4 bg-white text-primary-600 rounded-xl font-semibold hover:shadow-glow transition transform hover:scale-105"
          >
            Get Started Free
          </Link>
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="bg-dark-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-dark-400">
            © 2024 SkillFlow. Transforming the skill economy. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
