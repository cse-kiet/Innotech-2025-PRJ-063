import { motion } from 'framer-motion';
import { FaShieldAlt } from 'react-icons/fa';

function Navbar({ onGetStarted }) {
  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 glass-dark"
    >
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
            <FaShieldAlt className="text-white text-xl" />
          </div>
          <span className="text-white font-bold text-xl">Safe Route Finder</span>
        </div>

        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-white hover:text-pink-400 transition duration-300">
            Features
          </a>
          <a href="#about" className="text-white hover:text-pink-400 transition duration-300">
            About
          </a>
          <button
            onClick={onGetStarted}
            className="px-6 py-2 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-full font-semibold transition duration-300"
          >
            Get Started
          </button>
        </div>

        <button
          onClick={onGetStarted}
          className="md:hidden px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-full font-semibold"
        >
          Sign In
        </button>
      </div>
    </motion.nav>
  );
}

export default Navbar;
