import { useState, useEffect } from 'react';
import { auth } from './config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import { AnimatePresence } from 'framer-motion';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-20 w-20 border-b-4 border-white mx-auto mb-4"></div>
          <p className="text-white text-xl font-light">Loading Safe Route Finder...</p>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {user ? <Dashboard user={user} key="dashboard" /> : <LandingPage key="landing" />}
    </AnimatePresence>
  );
}

export default App;
