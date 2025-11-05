import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaTimes, FaStar } from 'react-icons/fa';
import { db } from '../config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { submitRouteFeedback } from '../services/api';

function FeedbackModal({ onClose, onSubmit, user, routeData }) {
  const [lighting, setLighting] = useState(0);
  const [streetSafety, setStreetSafety] = useState(0);
  const [overallRoute, setOverallRoute] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [selectedIssues, setSelectedIssues] = useState([]);

  const issueOptions = [
    { value: 'poor_lighting', label: '💡 Poor Lighting' },
    { value: 'bad_roads', label: '🛣️ Bad Road Conditions' },
    { value: 'safety_concerns', label: '🚨 Safety Concerns' },
    { value: 'traffic', label: '🚗 Heavy Traffic' }
  ];

  const toggleIssue = (issue) => {
    setSelectedIssues(prev => 
      prev.includes(issue) 
        ? prev.filter(i => i !== issue)
        : [...prev, issue]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (lighting === 0 || streetSafety === 0 || overallRoute === 0) {
      alert('Please provide all ratings');
      return;
    }

    setSubmitting(true);

    try {
      // Calculate average rating
      const avgRating = Math.round((lighting + streetSafety + overallRoute) / 3);
      
      // Extract coordinates from routeData
      const originCoords = routeData?.origin?.split(',') || ['0', '0'];
      const destCoords = routeData?.destination?.split(',') || ['0', '0'];
      
      // Submit to backend API (affects safety score)
      await submitRouteFeedback(
        parseFloat(originCoords[0]),
        parseFloat(originCoords[1]),
        parseFloat(destCoords[0]),
        parseFloat(destCoords[1]),
        avgRating,
        selectedIssues,
        `Lighting: ${lighting}/5, Safety: ${streetSafety}/5, Overall: ${overallRoute}/5`
      );
      
      // Also save to Firebase for record keeping
      await addDoc(collection(db, 'feedbacks'), {
        userId: user.uid,
        userName: user.displayName,
        userEmail: user.email,
        ratings: {
          lighting,
          streetSafety,
          overallRoute,
          average: avgRating
        },
        issues: selectedIssues,
        routeInfo: {
          origin: routeData?.originName || routeData?.origin || 'N/A',
          destination: routeData?.destinationName || routeData?.destination || 'N/A',
          distance: routeData?.distance || 0,
          duration: routeData?.duration || 0
        },
        timestamp: serverTimestamp()
      });

      alert('✅ Thank you for your feedback!\n\nYour input will help improve safety scores for this route.');
      onSubmit();
    } catch (error) {
      console.error('Feedback submission error:', error);
      
      if (error.code === 'permission-denied') {
        alert('❌ Firebase Permission Error\n\n' +
              'Please update Firestore security rules:\n' +
              '1. Go to Firebase Console\n' +
              '2. Navigate to Firestore Database > Rules\n' +
              '3. Add: allow read, write: if request.auth != null;\n' +
              '4. Click Publish\n\n' +
              'See FIREBASE_SETUP.md for detailed instructions.');
      } else {
        alert('Failed to submit feedback. Please try again.');
      }
      
      setSubmitting(false);
    }
  };

  const StarRating = ({ value, onChange, label }) => {
    return (
      <div className="mb-6">
        <label className="block text-white font-semibold mb-3">{label}</label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              className="transition duration-200 transform hover:scale-110"
            >
              <FaStar
                className={`text-4xl ${
                  star <= value ? 'text-yellow-400' : 'text-gray-600'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    );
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

        <h2 className="text-3xl font-bold text-white mb-4">
          Journey Feedback
        </h2>
        <p className="text-gray-300 mb-6">
          Help us make travel safer by sharing your experience
        </p>

        <form onSubmit={handleSubmit}>
          <StarRating
            value={lighting}
            onChange={setLighting}
            label="Street Lighting Quality"
          />

          <StarRating
            value={streetSafety}
            onChange={setStreetSafety}
            label="Street Safety & Crowd"
          />

          <StarRating
            value={overallRoute}
            onChange={setOverallRoute}
            label="Overall Route Experience"
          />

          {/* Issue Checkboxes */}
          <div className="mb-6">
            <label className="block text-white text-lg font-semibold mb-3">
              Report Issues (Optional)
            </label>
            <div className="space-y-2">
              {issueOptions.map((issue) => (
                <label
                  key={issue.id}
                  className="flex items-center p-3 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition-colors cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedIssues.includes(issue.id)}
                    onChange={() => toggleIssue(issue.id)}
                    className="w-5 h-5 text-pink-500 bg-gray-700 border-gray-600 rounded focus:ring-pink-500 focus:ring-2"
                  />
                  <span className="ml-3 text-white">
                    {issue.icon} {issue.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full px-6 py-4 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition duration-300 shadow-lg"
          >
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default FeedbackModal;
