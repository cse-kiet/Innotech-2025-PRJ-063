import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

// Set Mapbox access token
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

function MapplsMap({ routeData, onRouteCleared }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const routeLayerRef = useRef(null);
  const [userLocation, setUserLocation] = useState(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(null);

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error("Geolocation error:", error);
          // Default to New Delhi, India
          setUserLocation({ lat: 28.7041, lng: 77.1025 });
        }
      );
    } else {
      setUserLocation({ lat: 28.7041, lng: 77.1025 });
    }
  }, []);

  // Initialize Mapbox map
  useEffect(() => {
    if (!userLocation || !mapContainerRef.current || mapInstanceRef.current) return;

    try {
      console.log('✅ Initializing Mapbox map...');
      console.log('📍 User location:', userLocation);

      const map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: 'mapbox://styles/mapbox/dark-v11', // Dark theme for consistency with UI
        center: [userLocation.lng, userLocation.lat],
        zoom: 13,
        attributionControl: true,
      });

      // Add navigation controls
      map.addControl(new mapboxgl.NavigationControl(), 'top-right');

      // Add geolocate control
      const geolocateControl = new mapboxgl.GeolocateControl({
        positionOptions: {
          enableHighAccuracy: true
        },
        trackUserLocation: true,
        showUserHeading: true
      });
      map.addControl(geolocateControl, 'top-right');

      map.on('load', () => {
        console.log('✅ Mapbox map loaded successfully');
        setIsMapLoaded(true);

        // Add user location marker
        const marker = new mapboxgl.Marker({ color: '#8b5cf6' })
          .setLngLat([userLocation.lng, userLocation.lat])
          .setPopup(new mapboxgl.Popup().setHTML('<p>Your Location</p>'))
          .addTo(map);

        markersRef.current.push(marker);
      });

      map.on('error', (e) => {
        console.error('❌ Mapbox error:', e);
        setMapError('Failed to load map. Please check your internet connection.');
      });

      mapInstanceRef.current = map;

    } catch (error) {
      console.error('Map initialization error:', error);
      setMapError('Failed to initialize map: ' + error.message);
    }

    return () => {
      // Cleanup
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [userLocation]);

  // Handle route drawing
  useEffect(() => {
    if (!routeData || !mapInstanceRef.current || !isMapLoaded) return;

    const map = mapInstanceRef.current;

    // Clear existing markers (except user location)
    markersRef.current.slice(1).forEach(marker => marker.remove());
    markersRef.current = [markersRef.current[0]];

    // Remove existing route layer
    if (routeLayerRef.current) {
      if (map.getLayer('route')) {
        map.removeLayer('route');
      }
      if (map.getSource('route')) {
        map.removeSource('route');
      }
    }

    const fetchRoute = async () => {
      try {
        console.log('🗺️ Fetching route from Mapbox Directions API...');
        
        // Extract coordinates from routeData
        const originCoords = routeData.origin.split(',').map(parseFloat);
        const destCoords = routeData.destination.split(',').map(parseFloat);

        // Mapbox Directions API request
        const response = await fetch(
          `https://api.mapbox.com/directions/v5/mapbox/driving/${originCoords[1]},${originCoords[0]};${destCoords[1]},${destCoords[0]}?geometries=geojson&access_token=${mapboxgl.accessToken}`
        );

        const data = await response.json();

        if (data.routes && data.routes.length > 0) {
          const route = data.routes[0];
          
          // Add route layer
          map.addSource('route', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: route.geometry
            }
          });

          map.addLayer({
            id: 'route',
            type: 'line',
            source: 'route',
            layout: {
              'line-join': 'round',
              'line-cap': 'round'
            },
            paint: {
              'line-color': '#8b5cf6',
              'line-width': 6,
              'line-opacity': 0.8
            }
          });

          routeLayerRef.current = 'route';

          // Add markers for origin and destination
          const originMarker = new mapboxgl.Marker({ color: '#10b981' })
            .setLngLat([originCoords[1], originCoords[0]])
            .setPopup(new mapboxgl.Popup().setHTML('<p>Start</p>'))
            .addTo(map);

          const destMarker = new mapboxgl.Marker({ color: '#ef4444' })
            .setLngLat([destCoords[1], destCoords[0]])
            .setPopup(new mapboxgl.Popup().setHTML('<p>Destination</p>'))
            .addTo(map);

          markersRef.current.push(originMarker, destMarker);

          // Fit map to show entire route
          const coordinates = route.geometry.coordinates;
          const bounds = coordinates.reduce((bounds, coord) => {
            return bounds.extend(coord);
          }, new mapboxgl.LngLatBounds(coordinates[0], coordinates[0]));

          map.fitBounds(bounds, {
            padding: 50
          });

          console.log('✅ Route drawn successfully');
        }
      } catch (error) {
        console.error("Route drawing error:", error);
        setMapError('Failed to draw route. Please try again.');
      }
    };

    fetchRoute();
  }, [routeData, isMapLoaded]);

  if (mapError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900">
        <div className="text-center glass p-8 rounded-xl max-w-md">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h3 className="text-white text-xl font-bold mb-2">Map Error</h3>
          <p className="text-gray-300 mb-4">{mapError}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  if (!isMapLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-500 mx-auto mb-4"></div>
          <p className="text-white text-lg font-semibold">
            Loading Mapbox Map...
          </p>
          <p className="text-gray-400 text-sm mt-2">
            This may take a few seconds
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <div
        ref={mapContainerRef}
        className="w-full h-full"
        style={{ minHeight: "500px" }}
      />

      {routeData && onRouteCleared && (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={onRouteCleared}
          className="absolute bottom-4 right-4 glass-dark text-white px-6 py-3 rounded-lg hover:bg-purple-600/30 transition flex items-center space-x-2 shadow-lg"
        >
          <span>Clear Route</span>
          <span className="text-xl">×</span>
        </motion.button>
      )}
    </div>
  );
}

export default MapplsMap;
