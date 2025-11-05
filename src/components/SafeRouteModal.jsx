import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaMapMarkerAlt, FaSearch } from 'react-icons/fa';
import { filterLocations, getPopularDelhiNCRLocations } from '../data/indianLocations';

function SafeRouteModal({ onClose, onRouteCalculated }) {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [loading, setLoading] = useState(false);
  const [originSuggestions, setOriginSuggestions] = useState([]);
  const [destinationSuggestions, setDestinationSuggestions] = useState([]);
  const [showOriginSuggestions, setShowOriginSuggestions] = useState(false);
  const [showDestinationSuggestions, setShowDestinationSuggestions] = useState(false);
  const [activeField, setActiveField] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);
  
  const originInputRef = useRef(null);
  const destinationInputRef = useRef(null);

  // Get user's current location on component mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setUserLocation({ lat, lng });
          
          // Set origin to "My Current Location" by default
          setOrigin(`My Current Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
          setIsLoadingLocation(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          // Fallback to Delhi center if location not available
          setUserLocation({ lat: 28.7041, lng: 77.1025 });
          setOrigin('My Current Location (Delhi)');
          setIsLoadingLocation(false);
        }
      );
    } else {
      // Geolocation not supported
      setUserLocation({ lat: 28.7041, lng: 77.1025 });
      setOrigin('My Current Location (Delhi)');
      setIsLoadingLocation(false);
    }
  }, []);

  const handleOriginChange = (e) => {
    const value = e.target.value;
    setOrigin(value);
    
    if (value.length >= 2) {
      const suggestions = filterLocations(value);
      setOriginSuggestions(suggestions);
      setShowOriginSuggestions(true);
    } else {
      setOriginSuggestions([]);
      setShowOriginSuggestions(false);
    }
  };

  const handleDestinationChange = (e) => {
    const value = e.target.value;
    setDestination(value);
    
    if (value.length >= 2) {
      const suggestions = filterLocations(value);
      setDestinationSuggestions(suggestions);
      setShowDestinationSuggestions(true);
    } else {
      setDestinationSuggestions([]);
      setShowDestinationSuggestions(false);
    }
  };

  const selectOriginSuggestion = (suggestion) => {
    setOrigin(suggestion);
    setShowOriginSuggestions(false);
    setOriginSuggestions([]);
  };

  const selectDestinationSuggestion = (suggestion) => {
    setDestination(suggestion);
    setShowDestinationSuggestions(false);
    setDestinationSuggestions([]);
  };

  const handleOriginFocus = () => {
    setActiveField('origin');
    if (origin.length === 0) {
      // Show popular locations when field is empty
      setOriginSuggestions(getPopularDelhiNCRLocations());
      setShowOriginSuggestions(true);
    }
  };

  const handleDestinationFocus = () => {
    setActiveField('destination');
    if (destination.length === 0) {
      // Show popular locations when field is empty
      setDestinationSuggestions(getPopularDelhiNCRLocations());
      setShowDestinationSuggestions(true);
    }
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (originInputRef.current && !originInputRef.current.contains(event.target)) {
        setShowOriginSuggestions(false);
      }
      if (destinationInputRef.current && !destinationInputRef.current.contains(event.target)) {
        setShowDestinationSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!origin || !destination) {
      alert('Please enter both origin and destination');
      return;
    }

    setLoading(true);

    try {
      // Geocode origin and destination using Nominatim (OpenStreetMap's free geocoding)
      const geocodeLocation = async (location) => {
        // Check if it's "My Current Location"
        if (location.startsWith('My Current Location') && userLocation) {
          return {
            lat: userLocation.lat.toString(),
            lon: userLocation.lng.toString(),
            display_name: 'Your Current Location'
          };
        }
        
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}&limit=1`,
          {
            headers: {
              'Accept': 'application/json',
              'User-Agent': 'SafeRouteFinder/1.0'
            }
          }
        );
        const data = await response.json();
        return data[0] || null;
      };

      console.log('Geocoding locations...');
      const [originResult, destResult] = await Promise.all([
        geocodeLocation(origin),
        geocodeLocation(destination)
      ]);

      if (!originResult) {
        alert('❌ Origin location not found. Please try a different address.');
        setLoading(false);
        return;
      }

      if (!destResult) {
        alert('❌ Destination location not found. Please try a different address.');
        setLoading(false);
        return;
      }

      console.log('✅ Geocoding successful:', originResult, destResult);

      // Calculate approximate distance and duration
      const lat1 = parseFloat(originResult.lat);
      const lon1 = parseFloat(originResult.lon);
      const lat2 = parseFloat(destResult.lat);
      const lon2 = parseFloat(destResult.lon);

      // Haversine formula for distance
      const R = 6371e3; // Earth's radius in meters
      const φ1 = lat1 * Math.PI / 180;
      const φ2 = lat2 * Math.PI / 180;
      const Δφ = (lat2 - lat1) * Math.PI / 180;
      const Δλ = (lon2 - lon1) * Math.PI / 180;

      const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                Math.cos(φ1) * Math.cos(φ2) *
                Math.sin(Δλ/2) * Math.sin(Δλ/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const distance = R * c; // in meters

      // Estimate duration (assuming 30 km/h average speed in city)
      const duration = (distance / 1000) / 30 * 3600; // in seconds

      onRouteCalculated({
        origin: `${lat1},${lon1}`,
        destination: `${lat2},${lon2}`,
        originName: origin,
        destinationName: destination,
        distance: Math.round(distance),
        duration: Math.round(duration),
        geometry: 'real_route'
      });
      
      setLoading(false);
    } catch (error) {
      console.error('Route calculation error:', error);
      alert('❌ Failed to calculate route. Please check your internet connection and try again.');
      setLoading(false);
    }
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

        <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
          <FaMapMarkerAlt className="text-pink-500" />
          Find Safe Route
        </h2>

        {/* Helpful info message */}
        {!isLoadingLocation && origin.startsWith('My Current Location') && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 bg-purple-500/20 border border-purple-500/30 rounded-xl"
          >
            <p className="text-sm text-purple-200 flex items-center gap-2">
              <span className="text-lg">✨</span>
              Your current location is set as the starting point. You can change it anytime!
            </p>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div ref={originInputRef} className="relative">
            <label className="flex items-center gap-2 text-white font-semibold mb-2">
              From (Origin)
              {isLoadingLocation && (
                <span className="text-xs text-purple-400 animate-pulse">
                  📍 Getting your location...
                </span>
              )}
            </label>
            <div className="relative">
              <input
                type="text"
                value={origin}
                onChange={handleOriginChange}
                onFocus={handleOriginFocus}
                placeholder={isLoadingLocation ? "Getting your location..." : "Your current location (tap to change)"}
                className="w-full px-4 py-3 pl-12 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-pink-500 transition duration-300"
                required
                autoComplete="off"
                disabled={isLoadingLocation}
              />
              <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              {/* Current Location Indicator */}
              {origin.startsWith('My Current Location') && (
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-400 animate-pulse">
                  📍
                </span>
              )}
              {/* Reset to Current Location button */}
              {!origin.startsWith('My Current Location') && !isLoadingLocation && (
                <button
                  type="button"
                  onClick={() => {
                    if (userLocation) {
                      setOrigin(`My Current Location (${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)})`);
                    }
                  }}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs bg-purple-500 hover:bg-purple-600 text-white px-3 py-1 rounded-lg transition duration-300"
                  title="Use my current location"
                >
                  📍 Current
                </button>
              )}
            </div>
            
            {/* Origin Suggestions Dropdown */}
            <AnimatePresence>
              {showOriginSuggestions && originSuggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute z-50 w-full mt-2 bg-gray-800 border border-white/20 rounded-xl shadow-2xl max-h-64 overflow-y-auto"
                >
                  {origin.length === 0 && (
                    <div className="px-4 py-2 text-xs text-gray-400 border-b border-white/10">
                      Popular Locations in Delhi NCR
                    </div>
                  )}
                  {originSuggestions.map((suggestion, index) => (
                    <motion.button
                      key={index}
                      type="button"
                      onClick={() => selectOriginSuggestion(suggestion)}
                      className="w-full px-4 py-3 text-left text-white hover:bg-pink-500/20 transition duration-200 flex items-center gap-3 border-b border-white/5 last:border-b-0"
                      whileHover={{ x: 5 }}
                    >
                      <FaMapMarkerAlt className="text-pink-400 flex-shrink-0" />
                      <span className="text-sm">{suggestion}</span>
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            
            <p className="text-gray-400 text-sm mt-1">
              🔍 Try: Connaught Place, India Gate, Cyber Hub, IIT Delhi
            </p>
          </div>

          <div ref={destinationInputRef} className="relative">
            <label className="block text-white font-semibold mb-2">
              To (Destination)
            </label>
            <div className="relative">
              <input
                type="text"
                value={destination}
                onChange={handleDestinationChange}
                onFocus={handleDestinationFocus}
                placeholder="Search for destination..."
                className="w-full px-4 py-3 pl-12 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-pink-500 transition duration-300"
                required
                autoComplete="off"
              />
              <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>
            
            {/* Destination Suggestions Dropdown */}
            <AnimatePresence>
              {showDestinationSuggestions && destinationSuggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute z-50 w-full mt-2 bg-gray-800 border border-white/20 rounded-xl shadow-2xl max-h-64 overflow-y-auto"
                >
                  {destination.length === 0 && (
                    <div className="px-4 py-2 text-xs text-gray-400 border-b border-white/10">
                      Popular Locations in Delhi NCR
                    </div>
                  )}
                  {destinationSuggestions.map((suggestion, index) => (
                    <motion.button
                      key={index}
                      type="button"
                      onClick={() => selectDestinationSuggestion(suggestion)}
                      className="w-full px-4 py-3 text-left text-white hover:bg-purple-500/20 transition duration-200 flex items-center gap-3 border-b border-white/5 last:border-b-0"
                      whileHover={{ x: 5 }}
                    >
                      <FaMapMarkerAlt className="text-purple-400 flex-shrink-0" />
                      <span className="text-sm">{suggestion}</span>
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            
            <p className="text-gray-400 text-sm mt-1">
              🔍 Try: Hauz Khas, Noida Sector 18, Select Citywalk
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full px-6 py-4 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition duration-300 shadow-lg"
          >
            {loading ? 'Calculating Route...' : 'Calculate Safe Route'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default SafeRouteModal;
