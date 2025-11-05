import { useState } from 'react';
import { db } from '../config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

function FeedbackForm({ onClose, user, origin, destination }) {
  const [streetLight, setStreetLight] = useState(0);
  const [traffic, setTraffic] = useState(0);
  const [areaSafety, setAreaSafety] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (streetLight === 0 || traffic === 0 || areaSafety === 0) {
      alert('Please provide ratings for all categories');
      return;
    }

    setSubmitting(true);

    try {
      await addDoc(collection(db, 'feedbacks'), {
        userId: user.uid,
        userName: user.displayName,
        userEmail: user.email,
        origin: origin ? { lat: origin.lat(), lng: origin.lng() } : null,
        destination: destination ? { lat: destination.lat(), lng: destination.lng() } : null,
        ratings: {
          streetLight,
          traffic,
          areaSafety
        },
        timestamp: serverTimestamp()
      });

      alert('Thank you for your feedback!');
      onClose();
    } catch (error) {
      alert('Failed to submit feedback. Please try again.');
      setSubmitting(false);
    }
  };

  const StarRating = ({ value, onChange, label }) => {
    return (
      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          {label}
        </label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              className={`text-3xl transition duration-200 ${
                star <= value ? 'text-yellow-400' : 'text-gray-300'
              } hover:text-yellow-400`}
            >
              ★
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl font-bold"
        >
          &times;
        </button>

        <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-6">
          Journey Feedback
        </h2>

        <p className="text-gray-600 mb-6">
          Help us make travel safer by sharing your experience
        </p>

        <form onSubmit={handleSubmit}>
          <StarRating
            value={streetLight}
            onChange={setStreetLight}
            label="Street Light Visibility"
          />

          <StarRating
            value={traffic}
            onChange={setTraffic}
            label="Traffic Condition"
          />

          <StarRating
            value={areaSafety}
            onChange={setAreaSafety}
            label="Area Safety"
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-to-r from-primary to-secondary hover:from-indigo-600 hover:to-purple-600 text-white font-semibold py-4 rounded-xl transition duration-300 shadow-lg disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default FeedbackForm;
