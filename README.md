# Safe Route Finder - Women's Safety Navigation System

A comprehensive web application designed to enhance women's safety during travel in India through intelligent route planning, real-time journey monitoring, and community-driven safety feedback.

**Live Application:** [rnb-soul.netlify.app](https://rnb-soul.netlify.app)

---

## Table of Contents

1. [Frequently Asked Questions](#frequently-asked-questions)
2. [Installation Guide](#installation-guide)
3. [Challenges and Solutions](#challenges-and-solutions)
4. [Technical Architecture](#technical-architecture)

---

## Frequently Asked Questions

### What is Safe Route Finder?

Safe Route Finder is an intelligent web application that helps women plan and navigate safer routes across India. The application combines advanced mapping technology with real-time safety monitoring and community feedback to provide comprehensive protection during travel.

### Why is this application necessary?

Women's safety during travel remains a critical concern in India. Traditional navigation applications focus solely on the fastest or shortest routes without considering safety factors. Safe Route Finder addresses this gap by:

- Providing real-time journey monitoring with automatic emergency alerts
- Enabling community-driven safety feedback for route assessment
- Offering immediate emergency contact options and location sharing
- Creating a safety-focused navigation ecosystem that prioritizes women's security

### Key Benefits and Advantages

**Enhanced Safety Monitoring**
- Automatic SOS alert system that triggers when journey duration exceeds expected time by 50%
- Real-time location tracking with instant sharing capabilities
- Emergency contact management with one-tap access to emergency services

**Community-Powered Intelligence**
- Crowdsourced safety ratings for routes based on actual user experiences
- Multi-factor safety assessment including lighting, traffic conditions, and overall area safety
- Data-driven insights to help users make informed travel decisions

**User-Friendly Experience**
- Modern, intuitive interface with glassmorphism design principles
- Seamless Google authentication for secure access
- Responsive design compatible with desktop and mobile devices
- Real-time map visualization with Mappls (MapmyIndia) integration

**Technical Reliability**
- Built with React 18.2 for optimal performance and maintainability
- Firebase integration for secure data storage and authentication
- Vite build system ensuring fast development and production builds
- Comprehensive error handling and logging mechanisms

### How does the automatic SOS system work?

The application calculates expected journey duration based on route distance and typical travel speeds. If the user does not reach their destination within 150% of the expected time, the system automatically triggers an SOS alert. This alert captures the current location, notifies the designated emergency contact, and provides a shareable Google Maps link for immediate location tracking.

### What data is collected and how is privacy maintained?

The application collects:
- User authentication details (via Google Sign-In)
- Journey information (origin, destination, timestamps)
- Safety feedback ratings (anonymous community data)
- Emergency alerts when triggered

All data is stored securely in Firebase Firestore with appropriate security rules. Personal information is only shared with designated emergency contacts during SOS situations. The application does not sell or distribute user data to third parties.

### Is this application free to use?

Yes, the application is free for end users. The backend leverages Google Cloud Platform's free tier and Firebase's generous free quotas, which are sufficient for moderate usage. Mappls API provides comprehensive Indian map coverage within their free tier limits.

---

## Installation Guide

### Prerequisites and Requirements

Before setting up the project, ensure you have the following installed and configured:

**Required Software:**
- Node.js (version 18 or higher)
- npm (Node Package Manager, comes with Node.js)
- Git for version control
- Modern web browser (Chrome, Firefox, Safari, or Edge)

**Required API Keys and Services:**

1. **Mappls (MapmyIndia) API Key**
   - Visit [Mappls API Console](https://apis.mappls.com/)
   - Create a free account or sign in
   - Navigate to API Keys section
   - Generate a new API key for web applications
   - Note: Provides comprehensive Indian map coverage

2. **Firebase Project Setup**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add Project" and follow the setup wizard
   - Enable Google Authentication:
     - Navigate to Authentication > Sign-in method
     - Enable Google as a sign-in provider
   - Create a Firestore Database:
     - Navigate to Firestore Database > Create Database
     - Start in production mode (security rules can be configured later)
   - Collect the following credentials from Project Settings:
     - API Key
     - Auth Domain
     - Project ID
     - Storage Bucket
     - Messaging Sender ID
     - App ID
     - Measurement ID

### Step-by-Step Installation

**1. Clone the Repository**

```bash
git clone https://github.com/your-username/safe-route-finder.git
cd safe-route-finder
```

**2. Install Frontend Dependencies**

```bash
npm install
```

**3. Install Backend Dependencies**

```bash
cd backend
npm install
cd ..
```

**4. Configure Environment Variables**

Create a `.env` file in the project root directory:

```env
# Mappls API Configuration
VITE_MAPPLS_KEY=your_mappls_api_key_here

# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

**Important:** Replace all placeholder values with your actual API keys and configuration details. Never commit the `.env` file to version control.

**5. Start the Development Server**

Frontend:
```bash
npm run dev
```

Backend (in a separate terminal):
```bash
cd backend
npm start
```

**6. Access the Application**

Open your browser and navigate to:
```
http://localhost:5173
```

The backend API will be running on:
```
http://localhost:5000
```

### Building for Production

```bash
# Create optimized production build
npm run build

# Preview production build locally
npm run preview
```

The production-ready files will be generated in the `dist` directory.

### Deployment to Netlify

1. Push your code to a GitHub repository
2. Sign in to [Netlify](https://www.netlify.com/)
3. Click "Add new site" > "Import an existing project"
4. Connect your GitHub repository
5. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Node version: 18
6. Add environment variables in Netlify dashboard (same as `.env` file)
7. Deploy the application

---

## Challenges and Solutions

### Challenge 1: API Integration Complexity

**Problem Description:**
Integrating Mappls API presented initial challenges due to limited documentation for React applications and asynchronous script loading requirements. The API needed to be loaded dynamically and initialized properly before map components could render.

**Solution Implemented:**
- Created a custom React hook (`useMapplsLoader`) to handle asynchronous API loading
- Implemented proper error handling and loading states
- Utilized React Context API to provide map instance across components
- Added fallback mechanisms for API load failures

**Code Approach:**
```javascript
// Dynamic script loading with Promise-based approach
const loadMapplsAPI = () => {
  return new Promise((resolve, reject) => {
    if (window.mappls) {
      resolve(window.mappls);
      return;
    }
    const script = document.createElement('script');
    script.src = 'mappls-api-url';
    script.onload = () => resolve(window.mappls);
    script.onerror = reject;
    document.head.appendChild(script);
  });
};
```

### Challenge 2: Real-Time Journey Monitoring

**Problem Description:**
Implementing accurate journey time calculation and SOS trigger logic required careful consideration of various factors including traffic conditions, route complexity, and buffer time for unexpected delays.

**Solution Implemented:**
- Calculated base journey duration from Mappls route data
- Added 50% buffer time to account for real-world variations
- Implemented React state management with `useEffect` hooks for timer
- Created cleanup mechanisms to prevent memory leaks
- Added manual journey cancellation option

**Technical Implementation:**
- Used `setInterval` for countdown timer
- Stored journey start time in component state
- Compared elapsed time against expected duration threshold
- Triggered SOS alert when threshold exceeded

### Challenge 3: Firebase Authentication and Data Management

**Problem Description:**
Setting up Firebase authentication with Google Sign-In required proper configuration of OAuth credentials and handling various authentication states and error conditions.

**Solution Implemented:**
- Configured Firebase project with Google OAuth provider
- Implemented authentication state listener with `onAuthStateChanged`
- Created loading states to handle authentication checks
- Added comprehensive error handling for authentication failures
- Structured Firestore collections with proper data models

**Security Measures:**
- Implemented environment variable protection for API keys
- Set up Firebase security rules (to be configured based on requirements)
- Validated user authentication before allowing access to protected features

### Challenge 4: Responsive Design and User Experience

**Problem Description:**
Creating a modern, intuitive interface that works seamlessly across different devices while maintaining visual appeal and usability proved challenging, especially with complex map interactions.

**Solution Implemented:**
- Utilized Tailwind CSS utility classes for responsive design
- Implemented mobile-first design approach
- Created modal components with proper z-index management
- Added Framer Motion for smooth animations and transitions
- Optimized map component rendering to prevent performance issues

**Design Decisions:**
- Glassmorphism effect with backdrop-blur for modern aesthetic
- Gradient color schemes for visual hierarchy
- Floating action buttons for quick access to key features
- Clear visual feedback for user interactions

### Challenge 5: Cross-Browser Compatibility

**Problem Description:**
Geolocation API behaves differently across browsers, particularly on iOS Safari where permission handling requires specific user interactions.

**Solution Implemented:**
- Added browser detection and conditional logic
- Implemented permission request flow with clear user prompts
- Created fallback mechanisms for browsers without geolocation support
- Added error messages specific to browser limitations

### Challenge 6: State Management Complexity

**Problem Description:**
Managing application state across multiple components (map, route data, journey status, user information) without prop drilling became increasingly complex.

**Solution Implemented:**
- Structured component hierarchy to minimize state passing
- Utilized React hooks (`useState`, `useEffect`, `useCallback`) effectively
- Implemented proper component lifecycle management
- Created modular components with single responsibilities

---

## Technical Architecture

### Technology Stack

**Frontend Framework:**
- React 18.2.0 - Component-based UI development
- Vite 5.0.8 - Fast build tool and development server
- TailwindCSS 3.4.0 - Utility-first CSS framework

**Mapping and Location Services:**
- Mappls Web SDK 3.0 - Indian map data and routing
- Geolocation API - Real-time user location tracking

**Backend Services:**
- Node.js with Express - RESTful API server
- OSRM (Open Source Routing Machine) - Route calculation
- Overpass API - OpenStreetMap data queries

**Authentication and Database:**
- Firebase Authentication 10.7.1 - Google OAuth integration
- Firebase Firestore - NoSQL cloud database

**UI Enhancement Libraries:**
- Framer Motion 10.16.16 - Animation library
- React Icons 5.0.1 - Icon components

### Project Structure

```
safe-route-finder/
├── src/
│   ├── components/
│   │   ├── Auth/
│   │   │   └── Login.jsx              # Authentication component
│   │   ├── AnimatedBackground.jsx      # Particle animation background
│   │   ├── AreaDetailsPanel.jsx        # Area safety information display
│   │   ├── AuthModal.jsx               # Authentication modal wrapper
│   │   ├── EmergencyContactModal.jsx   # Emergency contact input
│   │   ├── EmergencyModal.jsx          # Emergency alert display
│   │   ├── ErrorBoundary.jsx           # Error handling component
│   │   ├── FeedbackForm.jsx            # Safety feedback collection
│   │   ├── FeedbackModal.jsx           # Feedback modal wrapper
│   │   ├── Map.jsx                     # Map container component
│   │   ├── MapboxMap.jsx               # Mapbox integration (alternative)
│   │   ├── MapContainer.jsx            # Main map logic container
│   │   ├── MapplsMap.jsx               # Mappls map implementation
│   │   ├── Navbar.jsx                  # Navigation bar
│   │   ├── SafeRouteModal.jsx          # Route planning interface
│   │   ├── SafeRoutePopup.jsx          # Route details popup
│   │   └── SOSAlert.jsx                # SOS alert component
│   ├── config/
│   │   └── firebase.js                 # Firebase configuration
│   ├── data/
│   │   └── indianLocations.js          # Indian cities data
│   ├── pages/
│   │   ├── Dashboard.jsx               # Main application dashboard
│   │   └── LandingPage.jsx             # Marketing landing page
│   ├── services/
│   │   └── api.js                      # API client functions
│   ├── App.jsx                         # Root application component
│   ├── main.jsx                        # Application entry point
│   └── index.css                       # Global styles
├── backend/
│   ├── routes/
│   │   ├── area.js                     # Area details API endpoints
│   │   ├── feedback.js                 # Feedback API endpoints
│   │   ├── route.js                    # Route calculation endpoints
│   │   └── score.js                    # Safety scoring endpoints
│   ├── services/
│   │   ├── cache.js                    # Response caching service
│   │   ├── feedback.js                 # Feedback processing
│   │   ├── osrm.js                     # OSRM routing service
│   │   ├── overpass.js                 # OpenStreetMap queries
│   │   └── score.js                    # Safety score calculation
│   ├── server.js                       # Express server configuration
│   └── package.json                    # Backend dependencies
├── public/
│   └── test-key.js                     # API key testing utility
├── .env                                # Environment variables (not in repo)
├── .gitignore                          # Git ignore configuration
├── index.html                          # HTML entry point
├── netlify.toml                        # Netlify deployment config
├── package.json                        # Frontend dependencies
├── postcss.config.js                   # PostCSS configuration
├── tailwind.config.js                  # Tailwind CSS configuration
├── vite.config.js                      # Vite build configuration
└── README.md                           # Project documentation
```

### Core Features Implementation

**1. User Authentication Flow**
- Users authenticate via Google OAuth through Firebase
- Authentication state persists across sessions
- Protected routes require authentication
- Secure token management handled by Firebase SDK

**2. Route Planning System**
- User inputs origin and destination
- Backend calculates optimal route using OSRM
- Route data includes distance, duration, and waypoints
- Frontend visualizes route on Mappls map

**3. Journey Monitoring System**
- Journey starts when user confirms emergency contact
- System tracks elapsed time against expected duration
- Real-time location updates every 5 seconds
- Automatic SOS trigger at 150% of expected time

**4. Emergency Alert System**
- Captures current GPS coordinates
- Creates Firestore document with alert details
- Generates Google Maps sharing link
- Displays emergency contact information
- Provides one-tap calling to emergency number (112)

**5. Safety Feedback Collection**
- Post-journey feedback form with three rating categories
- Star rating system (1-5) for each category
- Data stored in Firestore with user attribution
- Aggregated data used for route safety insights

### Database Schema

**Firestore Collections:**

**feedbacks collection:**
```javascript
{
  userId: string,
  userName: string,
  userEmail: string,
  origin: {
    lat: number,
    lng: number
  },
  destination: {
    lat: number,
    lng: number
  },
  ratings: {
    streetLight: number,      // 1-5
    traffic: number,           // 1-5
    areaSafety: number        // 1-5
  },
  timestamp: Timestamp
}
```

**sosAlerts collection:**
```javascript
{
  userId: string,
  userName: string,
  userEmail: string,
  emergencyContact: string,
  location: {
    lat: number,
    lng: number
  },
  message: string,
  timestamp: Timestamp
}
```

### API Endpoints

**Backend REST API:**

```
GET  /health                     # Health check
POST /api/route                  # Calculate route
GET  /api/area-details           # Get area safety details
POST /api/score                  # Calculate safety score
POST /api/feedback               # Submit feedback
GET  /api/feedback               # Retrieve feedback data
```

### Performance Optimizations

- React.memo for expensive component re-renders
- Lazy loading of map libraries
- Debounced search inputs
- Optimized bundle size with code splitting
- Image optimization and lazy loading
- Efficient state updates with useCallback
- Caching of API responses in backend

### Security Considerations

- Environment variables for sensitive data
- HTTPS enforcement in production
- Firebase security rules for data access control
- Input validation and sanitization
- CORS configuration for API access
- Regular dependency updates for security patches

---

## License

This project is developed for Innotech 2025 and is intended for women's safety enhancement.

## Support and Contact

For technical support, bug reports, or feature requests, please visit the live application at [rnb-soul.netlify.app](https://rnb-soul.netlify.app) or contact the development team.

---

**Built with dedication for enhancing women's safety across India.**
- Journey activation with timestamp tracking
- Real-time journey monitoring
- Cancel journey option

### 6. SOS Alert System

- Automatic alert trigger if destination not reached within 150% of expected time
- Current location capture and sharing
- Emergency contact notification
- Alert logging in Firebase Firestore
- Google Maps link generation for location sharing

### 7. Feedback System

- Post-journey feedback collection
- Three rating categories:
  - Street Light Visibility (1-5 stars)
  - Traffic Condition (1-5 stars)
  - Area Safety (1-5 stars)
- Feedback storage in Firebase Firestore
- User attribution with journey details

### 8. UI/UX Design

- Modern gradient-based design
- Soft color palette (indigo, purple, pink)
- Rounded corners and shadow effects
- Responsive layout for desktop and mobile
- Floating action buttons
- Clean, intuitive interface

## Project Structure

```
innotech2025/
├── src/
│   ├── components/
│   │   ├── Auth/
│   │   │   └── Login.jsx
│   │   ├── Map.jsx
│   │   ├── MapContainer.jsx
│   │   ├── SafeRoutePopup.jsx
│   │   ├── FeedbackForm.jsx
│   │   ├── EmergencyContactModal.jsx
│   │   └── SOSAlert.jsx
│   ├── config/
│   │   └── firebase.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

## Installation

1. Clone the repository:

```bash
cd e:\innotech2025
```

2. Install dependencies:

```bash
npm install
```

3. Ensure `.env` file is configured with all required API keys

4. Start development server:

```bash
npm run dev
```

5. Build for production:

```bash
npm run build
```

## Component Details

### Login.jsx

- Google OAuth integration
- Beautiful landing page with branding
- Error handling for authentication failures

### Map.jsx

- Google Maps component wrapper
- DirectionsRenderer integration
- Map configuration and styling

### MapContainer.jsx

- Main application logic container
- State management for routes and journey
- Integration of all sub-components
- SOS timer management

### SafeRoutePopup.jsx

- Modal for route input
- Google Places Autocomplete
- India-specific location filtering

### FeedbackForm.jsx

- Post-journey feedback collection
- Star rating system
- Firebase Firestore integration

### EmergencyContactModal.jsx

- Emergency contact input
- Validation for 10-digit phone numbers
- Journey initialization

### SOSAlert.jsx

- Emergency alert display
- Current location capture
- Firebase alert logging
- Google Maps location sharing

## Firebase Collections

### feedbacks

```json
{
  "userId": "string",
  "userName": "string",
  "userEmail": "string",
  "origin": { "lat": number, "lng": number },
  "destination": { "lat": number, "lng": number },
  "ratings": {
    "streetLight": number,
    "traffic": number,
    "areaSafety": number
  },
  "timestamp": timestamp
}
```

### sosAlerts

```json
{
  "userId": "string",
  "userName": "string",
  "userEmail": "string",
  "emergencyContact": "string",
  "location": { "lat": number, "lng": number },
  "message": "string",
  "timestamp": timestamp
}
```

## Key Features Flow

### Journey Flow

1. User logs in with Google
2. Clicks "Find Safe Route"
3. Enters origin and destination
4. Views calculated route on map
5. Enters emergency contact
6. Starts journey
7. System monitors journey time
8. User reaches destination or triggers SOS
9. Provides feedback

### SOS Flow

1. Journey starts with timer
2. Expected duration calculated (with 50% buffer)
3. If time exceeds, SOS alert triggered
4. Current location captured
5. Alert saved to Firebase
6. Emergency contact notified (simulated)
7. User can close alert if safe

## Performance Optimizations

- React.memo for map components
- Lazy loading of map libraries
- Efficient state management
- Optimized re-renders with useCallback
- Conditional component rendering

## Security Considerations

- Environment variables for API keys
- Firebase security rules (to be configured)
- Secure authentication flow
- No sensitive data in client code

## Future Enhancements

- AI-based route safety prediction
- Real-time safety alerts from other users
- Integration with local police departments
- Offline map support
- Multi-language support
- Dark mode

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Development Notes

- Uses Vite for fast development and building
- Tailwind CSS for utility-first styling
- Modern React patterns with hooks
- Clean code architecture
- Production-ready code quality

## Common Issues & Troubleshooting

### Google Maps Billing Error

**Error:** `BillingNotEnabledMapError`

**Solution:**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Enable billing for project `innotech-2025`
3. Enable required APIs:
   - Maps JavaScript API
   - Directions API
   - Places API
   - Geocoding API
4. See detailed guide: [GOOGLE_MAPS_BILLING_SETUP.md](./GOOGLE_MAPS_BILLING_SETUP.md)

**Note:** Google provides $200 free credit per month, which is sufficient for development and moderate production use.

### API Key Issues

If the map doesn't load:

1. Verify `.env` file exists in root directory
2. Check API key is correct
3. Restart development server: `npm run dev`
4. Clear browser cache

### Firebase Authentication Issues

If Google Sign-In fails:

1. Verify Firebase config in `.env`
2. Check Firebase Console → Authentication → Sign-in methods
3. Enable Google as sign-in provider
4. Add authorized domains (localhost for development)

### Build Errors

If `npm run dev` fails:

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

## Deployment Checklist

- [ ] **Enable Google Maps API billing** (REQUIRED)
- [ ] Configure Firebase security rules
- [ ] Set up production environment variables
- [ ] Configure Firebase authentication domains
- [ ] Set up Firestore indexes
- [ ] Test on multiple devices
- [ ] Configure CORS settings
- [ ] Set up monitoring and analytics
- [ ] Set API key restrictions for security
- [ ] Configure budget alerts in Google Cloud

## License

This project is developed for Innotech 2025 and is intended for women's safety enhancement.

## Support

For issues or questions, please contact the development team.

---

**Built with care for women's safety in India**
