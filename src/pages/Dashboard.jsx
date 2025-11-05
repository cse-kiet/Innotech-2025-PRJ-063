import { useState, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { motion } from 'framer-motion';
import { FaSignOutAlt, FaRoute, FaHistory } from 'react-icons/fa';
import MapboxMap from '../components/MapboxMap';
import SafeRouteModal from '../components/SafeRouteModal';
import FeedbackModal from '../components/FeedbackModal';
import EmergencyModal from '../components/EmergencyModal';
import SOSAlert from '../components/SOSAlert';

function Dashboard({ user }) {
  const [showSafeRouteModal, setShowSafeRouteModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showSOSAlert, setShowSOSAlert] = useState(false);
  const [journeyActive, setJourneyActive] = useState(false);
  const [journeyStartTime, setJourneyStartTime] = useState(null);
  const [expectedDuration, setExpectedDuration] = useState(0);
  const [routeData, setRouteData] = useState(null);
  const [emergencyContact, setEmergencyContact] = useState('');

  useEffect(() => {
    let timer;
    if (journeyActive && journeyStartTime && expectedDuration) {
      const checkTime = expectedDuration * 1.5 * 60 * 1000;
      
      timer = setTimeout(() => {
        setShowSOSAlert(true);
      }, checkTime);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [journeyActive, journeyStartTime, expectedDuration]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleRouteCalculated = (data) => {
    setRouteData(data);
    setExpectedDuration(data.duration / 60);
    setShowSafeRouteModal(false);
  };

  const handleStartJourney = (contact) => {
    setEmergencyContact(contact);
    setShowEmergencyModal(false);
    setJourneyActive(true);
    setJourneyStartTime(new Date());
  };

  const handleCancelJourney = () => {
    setJourneyActive(false);
    setJourneyStartTime(null);
    setRouteData(null);
    setExpectedDuration(0);
    setShowSOSAlert(false);
  };

  const handleReachDestination = () => {
    setJourneyActive(false);
    setShowFeedbackModal(true);
  };

  const handleFeedbackSubmit = () => {
    setShowFeedbackModal(false);
    setRouteData(null);
    setJourneyStartTime(null);
    setExpectedDuration(0);
  };

  return (
    <div className="relative w-full h-screen bg-gray-900">
      <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black/50 to-transparent p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="glass-dark px-6 py-3 rounded-2xl flex items-center gap-4">
            <img 
              src={user.photoURL} 
              alt={user.displayName}
              className="w-10 h-10 rounded-full border-2 border-pink-400"
            />
            <div>
              <p className="text-white font-semibold">{user.displayName}</p>
              <p className="text-gray-300 text-sm">{user.email}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="glass-dark px-6 py-3 rounded-xl text-white hover:bg-white/20 transition duration-300 flex items-center gap-2"
            >
              <FaHistory />
              <span className="hidden md:inline">History</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="glass-dark px-6 py-3 rounded-xl text-white hover:bg-red-500/30 transition duration-300 flex items-center gap-2"
            >
              <FaSignOutAlt />
              <span className="hidden md:inline">Logout</span>
            </motion.button>
          </div>
        </div>
      </div>

      <MapboxMap 
        routeData={routeData} 
        onRouteCleared={() => setRouteData(null)}
      />

      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex gap-4">
        {!journeyActive && !routeData && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowSafeRouteModal(true)}
            className="px-10 py-5 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-full shadow-2xl transition duration-300 font-semibold text-lg flex items-center gap-3"
          >
            <FaRoute />
            Find Safe Route
          </motion.button>
        )}

        {routeData && !journeyActive && (
          <>
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowEmergencyModal(true)}
              className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-full shadow-xl font-semibold"
            >
              Start Journey
            </motion.button>
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setRouteData(null)}
              className="px-8 py-4 bg-gray-700 hover:bg-gray-600 text-white rounded-full shadow-xl font-semibold"
            >
              Clear Route
            </motion.button>
          </>
        )}

        {journeyActive && (
          <>
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleReachDestination}
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-full shadow-xl font-semibold"
            >
              Reached Destination
            </motion.button>
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCancelJourney}
              className="px-8 py-4 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-full shadow-xl font-semibold"
            >
              Cancel Journey
            </motion.button>
          </>
        )}
      </div>

      {routeData && (
        <div className="absolute top-24 right-4 z-20 glass-dark p-6 rounded-2xl max-w-sm">
          <h3 className="text-white font-bold text-lg mb-4">Route Summary</h3>
          <div className="space-y-3 text-gray-200">
            <div className="flex justify-between">
              <span>Distance:</span>
              <span className="font-semibold">{(routeData.distance / 1000).toFixed(2)} km</span>
            </div>
            <div className="flex justify-between">
              <span>Duration:</span>
              <span className="font-semibold">{Math.round(routeData.duration / 60)} min</span>
            </div>
            <div className="flex justify-between">
              <span>Safety Score:</span>
              <span className="font-semibold text-green-400">High</span>
            </div>
          </div>
        </div>
      )}

      {showSafeRouteModal && (
        <SafeRouteModal 
          onClose={() => setShowSafeRouteModal(false)}
          onRouteCalculated={handleRouteCalculated}
        />
      )}

      {showFeedbackModal && (
        <FeedbackModal
          onClose={() => setShowFeedbackModal(false)}
          onSubmit={handleFeedbackSubmit}
          user={user}
          routeData={routeData}
        />
      )}

      {showEmergencyModal && (
        <EmergencyModal
          onClose={() => setShowEmergencyModal(false)}
          onSubmit={handleStartJourney}
        />
      )}

      {showSOSAlert && (
        <SOSAlert
          user={user}
          emergencyContact={emergencyContact}
          onClose={() => setShowSOSAlert(false)}
        />
      )}
    </div>
  );
}

export default Dashboard;
