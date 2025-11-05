import { forwardRef, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, DirectionsRenderer } from '@react-google-maps/api';

const center = {
  lat: 20.5937,
  lng: 78.9629
};

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

const options = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: true,
  fullscreenControl: true,
};

const libraries = ['places'];

const Map = forwardRef(({ directionsResponse }, ref) => {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: libraries
  });

  const onLoad = useCallback((map) => {
    if (ref) {
      ref.current = map;
    }
  }, [ref]);

  if (loadError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50">
        <div className="max-w-2xl mx-4 bg-white rounded-3xl shadow-2xl p-8">
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Google Maps API Error</h2>
            <p className="text-red-600 font-semibold mb-4">Billing Not Enabled</p>
          </div>
          
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
            <p className="text-sm text-gray-700 mb-2">
              <strong>Error:</strong> The Google Maps API key requires billing to be enabled.
            </p>
          </div>

          <div className="space-y-4 text-left">
            <h3 className="font-bold text-lg text-gray-800">How to fix this:</h3>
            <ol className="list-decimal list-inside space-y-2 text-gray-700">
              <li>Go to <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Google Cloud Console</a></li>
              <li>Select your project: <code className="bg-gray-100 px-2 py-1 rounded">innotech-2025</code></li>
              <li>Navigate to <strong>Billing</strong> in the left menu</li>
              <li>Link a billing account to your project</li>
              <li>Enable the following APIs:
                <ul className="list-disc list-inside ml-4 mt-2">
                  <li>Maps JavaScript API</li>
                  <li>Directions API</li>
                  <li>Places API</li>
                  <li>Geocoding API</li>
                </ul>
              </li>
              <li>Set up API restrictions for security</li>
              <li>Refresh this page</li>
            </ol>
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-xl">
            <p className="text-sm text-gray-600">
              <strong>Note:</strong> Google provides $200 free credit per month. For development, you can also use API restrictions to limit usage.
            </p>
          </div>

          <div className="mt-6 flex gap-4">
            <a
              href="https://console.cloud.google.com/billing"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 bg-gradient-to-r from-primary to-secondary hover:from-indigo-600 hover:to-purple-600 text-white font-semibold py-3 rounded-xl transition duration-300 text-center"
            >
              Open Billing Console
            </a>
            <button
              onClick={() => window.location.reload()}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 rounded-xl transition duration-300"
            >
              Refresh Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading Map...</p>
        </div>
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={center}
      zoom={5}
      options={options}
      onLoad={onLoad}
    >
      {directionsResponse && (
        <DirectionsRenderer 
          directions={directionsResponse}
          options={{
            polylineOptions: {
              strokeColor: '#6366f1',
              strokeWeight: 5,
              strokeOpacity: 0.8
            }
          }}
        />
      )}
    </GoogleMap>
  );
});

Map.displayName = 'Map';

export default Map;
