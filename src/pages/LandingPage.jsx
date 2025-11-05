import { motion } from 'framer-motion';
import { FaShieldAlt, FaRoute, FaStar, FaUsers, FaBell, FaMapMarkedAlt } from 'react-icons/fa';
import Navbar from '../components/Navbar';
import AuthModal from '../components/AuthModal';
import { useState } from 'react';
import AnimatedBackground from '../components/AnimatedBackground';

function LandingPage() {
  const [showAuthModal, setShowAuthModal] = useState(false);

  const features = [
    {
      icon: <FaShieldAlt className="text-4xl" />,
      title: "Safety First",
      description: "Real-time safety alerts and emergency SOS system for secure travel"
    },
    {
      icon: <FaRoute className="text-4xl" />,
      title: "Smart Routes",
      description: "AI-powered route selection based on lighting, traffic, and safety data"
    },
    {
      icon: <FaBell className="text-4xl" />,
      title: "Live Tracking",
      description: "Journey monitoring with automatic alerts if you don't reach on time"
    },
    {
      icon: <FaStar className="text-4xl" />,
      title: "Community Feedback",
      description: "Help others by rating routes and sharing safety experiences"
    },
    {
      icon: <FaMapMarkedAlt className="text-4xl" />,
      title: "India Coverage",
      description: "Complete coverage of Indian roads, colleges, hospitals, and landmarks"
    },
    {
      icon: <FaUsers className="text-4xl" />,
      title: "Built for Women",
      description: "Designed specifically for women's safety during late-night travel"
    }
  ];

  return (
    <div className="relative w-full min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 overflow-auto">
      <AnimatedBackground />
      
      <Navbar onGetStarted={() => setShowAuthModal(true)} />

      <section className="relative min-h-screen flex items-center justify-center px-4 pt-20">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.h1 
              className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              Find Your Safest Route
              <br />
              <span className="text-gradient bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
                Travel with Confidence
              </span>
            </motion.h1>

            <motion.p 
              className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto font-light"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              India's first AI-powered safe route finder designed for women's security.
              Navigate smart, stay safe, reach home with peace of mind.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <button
                onClick={() => setShowAuthModal(true)}
                className="px-10 py-4 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-full text-lg font-semibold shadow-2xl transition duration-300 transform hover:scale-105"
              >
                Get Started Free
              </button>
              <button
                onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
                className="px-10 py-4 glass text-white rounded-full text-lg font-semibold shadow-xl hover:bg-white/20 transition duration-300"
              >
                Learn More
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1 }}
              className="mt-12 flex items-center justify-center gap-8 text-white/80"
            >
              <div className="text-center">
                <p className="text-3xl font-bold">10K+</p>
                <p className="text-sm">Safe Journeys</p>
              </div>
              <div className="h-12 w-px bg-white/30"></div>
              <div className="text-center">
                <p className="text-3xl font-bold">500+</p>
                <p className="text-sm">Cities Covered</p>
              </div>
              <div className="h-12 w-px bg-white/30"></div>
              <div className="text-center">
                <p className="text-3xl font-bold">4.8★</p>
                <p className="text-sm">User Rating</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section id="features" className="relative py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Why Choose Safe Route Finder?
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Advanced technology meets compassionate design for your safety
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="glass p-8 rounded-3xl hover:bg-white/15 transition duration-300"
              >
                <div className="text-pink-400 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-300 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="glass-dark p-12 rounded-3xl"
          >
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Travel Safely?
            </h2>
            <p className="text-xl text-gray-300 mb-8">
              Join thousands of women who trust Safe Route Finder for their daily commute
            </p>
            <button
              onClick={() => setShowAuthModal(true)}
              className="px-12 py-5 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-full text-xl font-semibold shadow-2xl transition duration-300 transform hover:scale-105 animate-glow"
            >
              Start Your Safe Journey
            </button>
          </motion.div>
        </div>
      </section>

      <footer className="relative py-8 px-4 border-t border-white/10">
        <div className="max-w-6xl mx-auto text-center text-gray-400">
          <p className="mb-2">Made with care for Women's Safety in India</p>
          <p className="text-sm">Innotech 2025 - Safe Route Finder</p>
        </div>
      </footer>

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
    </div>
  );
}

export default LandingPage;
