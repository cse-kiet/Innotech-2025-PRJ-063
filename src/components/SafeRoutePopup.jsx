import { useState, useRef, useEffect } from 'react';
import { Autocomplete } from '@react-google-maps/api';

function SafeRoutePopup({ onClose, onSubmit }) {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  
  const originRef = useRef(null);
  const destinationRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!origin || !destination) {
      alert('Please enter both origin and destination');
      return;
    }

    onSubmit(origin, destination);
    onClose();
  };

  const handleOriginPlaceChanged = () => {
    if (originRef.current) {
      const place = originRef.current.getPlace();
      if (place.formatted_address) {
        setOrigin(place.formatted_address);
      }
    }
  };

  const handleDestinationPlaceChanged = () => {
    if (destinationRef.current) {
      const place = destinationRef.current.getPlace();
      if (place.formatted_address) {
        setDestination(place.formatted_address);
      }
    }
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
          Find Your Safe Route
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Starting Location
            </label>
            <Autocomplete
              onLoad={(autocomplete) => (originRef.current = autocomplete)}
              onPlaceChanged={handleOriginPlaceChanged}
              options={{
                componentRestrictions: { country: 'in' },
                fields: ['formatted_address', 'geometry', 'name']
              }}
            >
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="Enter your starting point"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary focus:outline-none transition duration-200"
                required
              />
            </Autocomplete>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Destination
            </label>
            <Autocomplete
              onLoad={(autocomplete) => (destinationRef.current = autocomplete)}
              onPlaceChanged={handleDestinationPlaceChanged}
              options={{
                componentRestrictions: { country: 'in' },
                fields: ['formatted_address', 'geometry', 'name']
              }}
            >
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Enter your destination"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary focus:outline-none transition duration-200"
                required
              />
            </Autocomplete>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-primary to-secondary hover:from-indigo-600 hover:to-purple-600 text-white font-semibold py-4 rounded-xl transition duration-300 shadow-lg"
          >
            Calculate Safe Route
          </button>
        </form>
      </div>
    </div>
  );
}

export default SafeRoutePopup;
