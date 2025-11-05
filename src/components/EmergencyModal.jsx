import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaTimes, FaPhone } from 'react-icons/fa';

function EmergencyModal({ onClose, onSubmit }) {
  const [contact, setContact] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!contact) {
      alert('Please enter an emergency contact number');
      return;
    }

    if (contact.length < 10) {
      alert('Please enter a valid 10-digit phone number');
      return;
    }

    onSubmit(contact);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="glass-dark p-8 rounded-3xl max-w-lg w-full relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white hover:text-pink-400 transition duration-300"
        >
          <FaTimes className="text-2xl" />
        </button>

        <h2 className="text-3xl font-bold text-white mb-4 flex items-center gap-3">
          <FaPhone className="text-pink-500" />
          Emergency Contact
        </h2>
        <p className="text-gray-300 mb-6">
          For your safety, please provide an emergency contact number. We will alert them if you don't reach your destination on time.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-white font-semibold mb-2">
              Emergency Contact Number
            </label>
            <input
              type="tel"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Enter 10-digit mobile number"
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-pink-500 transition duration-300"
              required
              pattern="[0-9]{10}"
              maxLength="10"
            />
          </div>

          <button
            type="submit"
            className="w-full px-6 py-4 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold rounded-xl transition duration-300 shadow-lg"
          >
            Start Safe Journey
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default EmergencyModal;
