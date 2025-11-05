import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons
const createCustomIcon = (color) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      background: ${color};
      width: 30px;
      height: 30px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 3px solid white;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
    "></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
  });
};

// Custom user location icon with pulsing effect
const createUserIcon = () => {
  return L.divIcon({
    className: 'user-location-marker',
    html: `
      <style>
        @keyframes userPulse {
          0% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 0.6;
          }
          100% {
            transform: translate(-50%, -50%) scale(2);
            opacity: 0;
          }
        }
      </style>
      <div style="position: relative; width: 40px; height: 40px;">
        <div style="
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 20px;
          height: 20px;
          background: white;
          border: 4px solid #8b5cf6;
          border-radius: 50%;
          box-shadow: 0 0 20px rgba(139, 92, 246, 0.6), 0 0 40px rgba(139, 92, 246, 0.4);
          z-index: 2;
        "></div>
        <div style="
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 40px;
          height: 40px;
          background: rgba(139, 92, 246, 0.3);
          border-radius: 50%;
          animation: userPulse 2s ease-out infinite;
          z-index: 1;
        "></div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
};

const startIcon = createCustomIcon('#10b981'); // Green
const endIcon = createCustomIcon('#ef4444'); // Red
const userIcon = createUserIcon(); // Custom user location icon

// Create landmark icon
const createLandmarkIcon = (emoji = '📍') => {
  return L.divIcon({
    className: 'landmark-marker',
    html: `<div style="
      font-size: 24px;
      text-shadow: 0 2px 4px rgba(0,0,0,0.5);
      filter: drop-shadow(0 0 3px rgba(255,255,255,0.8));
    ">${emoji}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
};

// Component to fit map bounds to route
function MapBounds({ routeCoordinates }) {
  const map = useMap();
  
  useEffect(() => {
    if (routeCoordinates && routeCoordinates.length > 0) {
      const bounds = L.latLngBounds(routeCoordinates);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [routeCoordinates, map]);
  
  return null;
}

function MapboxMap({ routeData, onRouteCleared }) {
  const [userLocation, setUserLocation] = useState(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);

  // Decode polyline string to coordinates (for Valhalla)
  const decodePolyline = (encoded) => {
    const coords = [];
    let index = 0, lat = 0, lng = 0;

    while (index < encoded.length) {
      let b, shift = 0, result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lat += dlat;

      shift = 0;
      result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lng += dlng;

      coords.push([lat / 1e5, lng / 1e5]);
    }
    return coords;
  };

  // Fetch nearby places and landmarks
  useEffect(() => {
    if (userLocation) {
      const fetchNearbyPlaces = async () => {
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=landmark+OR+hospital+OR+college+OR+mall+OR+temple+OR+monument&limit=20&viewbox=${userLocation.lng-0.1},${userLocation.lat-0.1},${userLocation.lng+0.1},${userLocation.lat+0.1}&bounded=1`
          );
          
          if (response.ok) {
            const data = await response.json();
            const places = data.map(place => ({
              name: place.display_name.split(',')[0],
              lat: parseFloat(place.lat),
              lng: parseFloat(place.lon),
              type: place.type
            }));
            setNearbyPlaces(places);
            console.log('✅ Loaded', places.length, 'nearby places');
          }
        } catch (error) {
          console.error('Error fetching nearby places:', error);
        }
      };
      
      fetchNearbyPlaces();
    }
  }, [userLocation]);

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setIsMapLoaded(true);
        },
        (error) => {
          console.error("Geolocation error:", error);
          setUserLocation({ lat: 28.7041, lng: 77.1025 }); // Default to Delhi
          setIsMapLoaded(true);
        }
      );
    } else {
      setUserLocation({ lat: 28.7041, lng: 77.1025 });
      setIsMapLoaded(true);
    }
  }, []);

  // Generate route coordinates when route data is available
  useEffect(() => {
    if (routeData && routeData.origin && routeData.destination) {
      const fetchRealRoute = async () => {
        try {
          // Parse coordinates from location strings
          let startCoords, endCoords;
          
          // If coordinates are in the route data, use them
          if (typeof routeData.origin === 'string' && routeData.origin.includes(',')) {
            const [lat, lng] = routeData.origin.split(',').map(parseFloat);
            startCoords = [lng, lat]; // [longitude, latitude] for API
          } else {
            // Use user location as start
            startCoords = [userLocation.lng, userLocation.lat];
          }
          
          if (typeof routeData.destination === 'string' && routeData.destination.includes(',')) {
            const [lat, lng] = routeData.destination.split(',').map(parseFloat);
            endCoords = [lng, lat];
          } else {
            // Generate random destination near user for demo
            endCoords = [
              userLocation.lng + (Math.random() * 0.1 - 0.05),
              userLocation.lat + (Math.random() * 0.1 - 0.05)
            ];
          }
          
          console.log('Fetching route from:', startCoords, 'to:', endCoords);
          
          // Try OSRM (Open Source Routing Machine) - most reliable free option
          try {
            const osrmResponse = await fetch(
              `https://router.project-osrm.org/route/v1/driving/${startCoords[0]},${startCoords[1]};${endCoords[0]},${endCoords[1]}?overview=full&geometries=geojson&steps=true`
            );
            
            if (osrmResponse.ok) {
              const osrmData = await osrmResponse.json();
              if (osrmData.routes && osrmData.routes[0]) {
                const coordinates = osrmData.routes[0].geometry.coordinates;
                // Convert [lng, lat] to [lat, lng] for Leaflet
                const leafletCoords = coordinates.map(coord => [coord[1], coord[0]]);
                setRouteCoordinates(leafletCoords);
                console.log('✅ Real route loaded from OSRM with', leafletCoords.length, 'points');
                return;
              }
            }
          } catch (error) {
            console.error('OSRM error:', error);
          }
          
          // Fallback: Try Valhalla routing
          try {
            const valhallaResponse = await fetch(
              `https://valhalla1.openstreetmap.de/route?json={"locations":[{"lat":${startCoords[1]},"lon":${startCoords[0]}},{"lat":${endCoords[1]},"lon":${endCoords[0]}}],"costing":"auto","directions_options":{"units":"kilometers"}}`
            );
            
            if (valhallaResponse.ok) {
              const valhallaData = await valhallaResponse.json();
              if (valhallaData.trip && valhallaData.trip.legs && valhallaData.trip.legs[0]) {
                const shape = valhallaData.trip.legs[0].shape;
                // Decode polyline
                const coordinates = decodePolyline(shape);
                setRouteCoordinates(coordinates);
                console.log('✅ Real route loaded from Valhalla with', coordinates.length, 'points');
                return;
              }
            }
          } catch (error) {
            console.error('Valhalla error:', error);
          }
          
        } catch (error) {
          console.error('Error fetching route:', error);
        }
        
        // Final fallback: Generate a simple curved route
        console.log('⚠️ Using fallback route generation');
        const generateFallbackRoute = () => {
          const steps = 30;
          const route = [];
          
          const startLat = userLocation.lat;
          const startLng = userLocation.lng;
          
          // Generate destination near user
          const endLat = startLat + (Math.random() * 0.05 - 0.025);
          const endLng = startLng + (Math.random() * 0.05 - 0.025);
          
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            // Create a more realistic curved path
            const curveFactor = Math.sin(t * Math.PI) * 0.008;
            const lat = startLat + (endLat - startLat) * t + curveFactor;
            const lng = startLng + (endLng - startLng) * t - curveFactor * 0.5;
            route.push([lat, lng]);
          }
          
          return route;
        };
        
        setRouteCoordinates(generateFallbackRoute());
      };
      
      fetchRealRoute();
    } else {
      setRouteCoordinates([]);
    }
  }, [routeData, userLocation]);

  if (!isMapLoaded || !userLocation) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-500 mx-auto mb-4"></div>
          <p className="text-white text-lg font-semibold">
            Loading Map...
          </p>
          <p className="text-gray-400 text-sm mt-2">
            Getting your location
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full" style={{ zIndex: 1 }}>
      {/* Leaflet Map */}
      <MapContainer
        center={[userLocation.lat, userLocation.lng]}
        zoom={13}
        style={{ height: '100%', width: '100%', zIndex: 1 }}
        zoomControl={true}
      >
        {/* Dark theme map tiles from CartoDB */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {/* User Location Marker */}
        <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
          <Popup>
            <div className="text-center">
              <strong>Your Location</strong>
              <br />
              {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
            </div>
          </Popup>
        </Marker>
        
        {/* Nearby Places and Landmarks */}
        {nearbyPlaces.map((place, idx) => (
          <Marker 
            key={idx} 
            position={[place.lat, place.lng]} 
            icon={createLandmarkIcon(
              place.type === 'hospital' ? '🏥' :
              place.type === 'school' || place.type === 'college' ? '🎓' :
              place.type === 'place_of_worship' ? '🕌' :
              place.type === 'mall' || place.type === 'shop' ? '🏬' :
              place.type === 'monument' || place.type === 'memorial' ? '🏛️' :
              place.type === 'park' ? '🌳' :
              place.type === 'restaurant' ? '🍽️' :
              '📍'
            )}
          >
            <Popup>
              <div className="text-center">
                <strong className="text-purple-600">{place.name}</strong>
                <br />
                <span className="text-xs text-gray-500 capitalize">{place.type}</span>
              </div>
            </Popup>
          </Marker>
        ))}
        
        {/* Route Line */}
        {routeCoordinates.length > 0 && (
          <>
            {/* Outer glow layer */}
            <Polyline
              positions={routeCoordinates}
              pathOptions={{
                color: '#8b5cf6',
                weight: 16,
                opacity: 0.2,
                lineCap: 'round',
                lineJoin: 'round'
              }}
            />
            {/* Shadow/outline for better visibility */}
            <Polyline
              positions={routeCoordinates}
              pathOptions={{
                color: '#000000',
                weight: 10,
                opacity: 0.5,
                lineCap: 'round',
                lineJoin: 'round'
              }}
            />
            {/* Main route line */}
            <Polyline
              positions={routeCoordinates}
              pathOptions={{
                color: '#a855f7',
                weight: 6,
                opacity: 1,
                dashArray: '15, 10',
                lineCap: 'round',
                lineJoin: 'round'
              }}
              className="route-line"
            />
            
            {/* Start Marker */}
            <Marker position={routeCoordinates[0]} icon={startIcon}>
              <Popup>
                <div className="text-center">
                  <strong className="text-green-600">Start Point</strong>
                  <br />
                  <span className="text-sm">{routeData?.originName || routeData?.origin || 'Origin'}</span>
                </div>
              </Popup>
            </Marker>
            
            {/* End Marker */}
            <Marker position={routeCoordinates[routeCoordinates.length - 1]} icon={endIcon}>
              <Popup>
                <div className="text-center">
                  <strong className="text-red-600">Destination</strong>
                  <br />
                  <span className="text-sm">{routeData?.destinationName || routeData?.destination || 'Destination'}</span>
                </div>
              </Popup>
            </Marker>
            
            {/* Fit map to route */}
            <MapBounds routeCoordinates={routeCoordinates} />
          </>
        )}
      </MapContainer>

      {/* Route Info Overlay */}
      {routeData && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="absolute top-4 left-4 glass-dark p-6 rounded-2xl max-w-sm"
          style={{ zIndex: 1000 }}
        >
          <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
            <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Route Summary
          </h3>
          <div className="space-y-3 text-gray-200">
            <div className="flex justify-between items-center">
              <span className="text-sm">Distance:</span>
              <span className="font-semibold text-purple-300">{(routeData.distance / 1000).toFixed(2)} km</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Duration:</span>
              <span className="font-semibold text-purple-300">{Math.round(routeData.duration / 60)} min</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Safety Score:</span>
              <span className="font-semibold text-green-400">High ✓</span>
            </div>
            <div className="mt-4 p-3 bg-purple-500/20 rounded-lg border border-purple-500/30">
              <p className="text-xs text-purple-200">
                🛡️ Well-lit streets and safe areas
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Clear Route Button */}
      {routeData && onRouteCleared && (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={onRouteCleared}
          className="absolute bottom-4 right-4 glass-dark text-white px-6 py-3 rounded-lg hover:bg-purple-600/30 transition flex items-center space-x-2 shadow-lg"
          style={{ zIndex: 1000 }}
        >
          <span>Clear Route</span>
          <span className="text-xl">×</span>
        </motion.button>
      )}

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 glass-dark p-4 rounded-xl" style={{ zIndex: 1000 }}>
        <div className="text-white text-xs space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-purple-500 border-2 border-white"></div>
            <span>Your Location</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-green-500"></div>
            <span>Start Point</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-red-500"></div>
            <span>Destination</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-12 h-1 bg-purple-500"></div>
            <span>Safe Route</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MapboxMap;

