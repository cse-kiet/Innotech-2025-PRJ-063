import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FaExclamationTriangle } from 'react-icons/fa';
import { db } from '../config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

function SOSAlert({ user, emergencyContact, onClose }) {
  const [location, setLocation] = useState(null);
  const [alerted, setAlerted] = useState(false);

  useEffect(() => {
    if (navigator.geolocation && !alerted) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const currentLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setLocation(currentLocation);
          sendSOSAlert(currentLocation);
        },
        (error) => {
          sendSOSAlert(null);
        }
      );
    }
  }, [alerted]);

  const sendSOSAlert = async (currentLocation) => {
    if (alerted) return;
    
    setAlerted(true);

    const alertMessage = `SOS ALERT: ${user.displayName} may be in danger. Last known location: ${
      currentLocation 
        ? `https://www.google.com/maps?q=${currentLocation.lat},${currentLocation.lng}`
        : 'Location unavailable'
    }. Contact: ${user.email}`;

    try {
      await addDoc(collection(db, 'sosAlerts'), {
        userId: user.uid,
        userName: user.displayName,
        userEmail: user.email,
        emergencyContact: emergencyContact,
        location: currentLocation,
        message: alertMessage,
        timestamp: serverTimestamp()
      });

      console.log('SOS Alert sent:', alertMessage);
    } catch (error) {
      console.error('Failed to log SOS alert:', error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-red-900/95 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        className="glass-dark p-8 rounded-3xl max-w-lg w-full border-4 border-red-500"
      >
        <div className="text-center mb-6">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="w-24 h-24 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <FaExclamationTriangle className="text-5xl text-white" />
          </motion.div>
          
          <h2 className="text-4xl font-bold text-white mb-4">
            SOS ALERT ACTIVATED
          </h2>

          <p className="text-gray-200 text-lg mb-4">
            You have not reached your destination within the expected time.
          </p>

          <p className="text-gray-300 mb-4">
            An alert has been sent to your emergency contact:
          </p>
          <p className="text-white font-bold text-xl mb-4">
            {emergencyContact}
          </p>

          {location && (
            <div className="glass p-4 rounded-xl mb-4">
              <p className="text-gray-300 mb-2">Your current location:</p>
              <a
                href={`https://www.google.com/maps?q=${location.lat},${location.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-pink-400 hover:text-pink-300 underline font-semibold"
              >
                View on Maps
              </a>
            </div>
          )}

          <div className="glass p-4 rounded-xl mb-6 bg-yellow-500/20 border border-yellow-500">
            <p className="text-yellow-200 font-semibold">
              If you're in danger, please call emergency services immediately: 112
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full px-6 py-4 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white font-semibold rounded-xl transition duration-300 shadow-lg text-lg"
        >
          I'm Safe - Close Alert
        </button>
      </motion.div>
    </motion.div>
  );
}

export default SOSAlert;
