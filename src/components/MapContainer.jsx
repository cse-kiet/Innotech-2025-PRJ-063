import { useState, useCallback, useRef, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import Map from './Map';
import SafeRoutePopup from './SafeRoutePopup';
import FeedbackForm from './FeedbackForm';
import EmergencyContactModal from './EmergencyContactModal';
import SOSAlert from './SOSAlert';

function MapContainer({ user }) {
  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [directionsResponse, setDirectionsResponse] = useState(null);
  const [distance, setDistance] = useState('');
  const [duration, setDuration] = useState('');
  const [showSafeRoutePopup, setShowSafeRoutePopup] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [journeyActive, setJourneyActive] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [emergencyContact, setEmergencyContact] = useState('');
  const [journeyStartTime, setJourneyStartTime] = useState(null);
  const [expectedDuration, setExpectedDuration] = useState(0);
  const [showSOSAlert, setShowSOSAlert] = useState(false);

  const mapRef = useRef(null);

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
      alert('Logout failed');
    }
  };

  const calculateRoute = useCallback(async (originInput, destinationInput) => {
    if (!originInput || !destinationInput) {
      return;
    }

    const directionsService = new google.maps.DirectionsService();
    
    try {
      const results = await directionsService.route({
        origin: originInput,
        destination: destinationInput,
        travelMode: google.maps.TravelMode.DRIVING,
      });

      setDirectionsResponse(results);
      setDistance(results.routes[0].legs[0].distance.text);
      setDuration(results.routes[0].legs[0].duration.text);
      
      const durationInMinutes = results.routes[0].legs[0].duration.value / 60;
      setExpectedDuration(durationInMinutes);

      setOrigin(results.routes[0].legs[0].start_location);
      setDestination(results.routes[0].legs[0].end_location);

      if (mapRef.current) {
        const bounds = new google.maps.LatLngBounds();
        results.routes[0].legs[0].steps.forEach(step => {
          bounds.extend(step.start_location);
          bounds.extend(step.end_location);
        });
        mapRef.current.fitBounds(bounds);
      }
    } catch (error) {
      alert('Could not calculate route. Please try again.');
    }
  }, []);

  const handleStartJourney = (contact) => {
    setEmergencyContact(contact);
    setShowEmergencyModal(false);
    setJourneyActive(true);
    setJourneyStartTime(new Date());
  };

  const handleCancelJourney = () => {
    setJourneyActive(false);
    setJourneyStartTime(null);
    setDirectionsResponse(null);
    setOrigin(null);
    setDestination(null);
    setDistance('');
    setDuration('');
    setExpectedDuration(0);
    setShowSOSAlert(false);
  };

  const handleReachDestination = () => {
    setJourneyActive(false);
    setShowFeedback(true);
  };

  const clearRoute = () => {
    setDirectionsResponse(null);
    setOrigin(null);
    setDestination(null);
    setDistance('');
    setDuration('');
    setJourneyActive(false);
    setJourneyStartTime(null);
    setExpectedDuration(0);
    setShowSOSAlert(false);
  };

  return (
    <div className="relative w-full h-full">
      <div className="absolute top-4 left-4 right-4 z-10 flex justify-between items-start gap-4">
        <div className="bg-white rounded-2xl shadow-lg p-4 flex-1 max-w-md">
          <div className="flex items-center gap-3">
            <img 
              src={user.photoURL} 
              alt="Profile" 
              className="w-12 h-12 rounded-full border-2 border-primary"
            />
            <div className="flex-1">
              <p className="font-semibold text-gray-800">{user.displayName}</p>
              <p className="text-sm text-gray-500">{user.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition duration-200 text-sm font-medium"
            >
              Logout
            </button>
          </div>
        </div>

        {distance && (
          <div className="bg-white rounded-2xl shadow-lg p-4">
            <p className="text-sm text-gray-600">Distance: <span className="font-semibold text-gray-800">{distance}</span></p>
            <p className="text-sm text-gray-600">Duration: <span className="font-semibold text-gray-800">{duration}</span></p>
          </div>
        )}
      </div>

      <Map 
        ref={mapRef}
        directionsResponse={directionsResponse}
      />

      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10 flex gap-4">
        {!journeyActive && !directionsResponse && (
          <button
            onClick={() => setShowSafeRoutePopup(true)}
            className="px-8 py-4 bg-gradient-to-r from-primary to-secondary hover:from-indigo-600 hover:to-purple-600 text-white rounded-full shadow-xl transition duration-300 font-semibold text-lg"
          >
            Find Safe Route
          </button>
        )}

        {directionsResponse && !journeyActive && (
          <>
            <button
              onClick={() => setShowEmergencyModal(true)}
              className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-full shadow-xl transition duration-300 font-semibold text-lg"
            >
              Start Journey
            </button>
            <button
              onClick={clearRoute}
              className="px-8 py-4 bg-gray-500 hover:bg-gray-600 text-white rounded-full shadow-xl transition duration-300 font-semibold text-lg"
            >
              Clear Route
            </button>
          </>
        )}

        {journeyActive && (
          <>
            <button
              onClick={handleReachDestination}
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white rounded-full shadow-xl transition duration-300 font-semibold text-lg"
            >
              Reached Destination
            </button>
            <button
              onClick={handleCancelJourney}
              className="px-8 py-4 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white rounded-full shadow-xl transition duration-300 font-semibold text-lg"
            >
              Cancel Journey
            </button>
          </>
        )}
      </div>

      {showSafeRoutePopup && (
        <SafeRoutePopup
          onClose={() => setShowSafeRoutePopup(false)}
          onSubmit={calculateRoute}
        />
      )}

      {showFeedback && (
        <FeedbackForm
          onClose={() => {
            setShowFeedback(false);
            clearRoute();
          }}
          user={user}
          origin={origin}
          destination={destination}
        />
      )}

      {showEmergencyModal && (
        <EmergencyContactModal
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

export default MapContainer;
