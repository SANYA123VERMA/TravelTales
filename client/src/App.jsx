import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AmbientAudioPlayer from './components/AmbientAudioPlayer';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Explore from './pages/Explore';
import CreateTale from './pages/CreateTale';
import TaleDetails from './pages/TaleDetails';
import Profile from './pages/Profile';
import Favorites from './pages/Favorites';
import Dashboard from './pages/Dashboard';
import EditTale from './pages/EditTale';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AITripPlanner from './pages/AITripPlanner';
import Leaderboard from './pages/Leaderboard';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
          <Navbar />
          
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/tales/:id" element={<TaleDetails />} />
              <Route path="/profile/:username" element={<Profile />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/leaderboard" element={<Leaderboard />} />

              {/* Private Routes */}
              <Route 
                path="/create" 
                element={
                  <ProtectedRoute>
                    <CreateTale />
                  </ProtectedRoute>
                } 
                />
              <Route 
                path="/favorites" 
                element={
                  <ProtectedRoute>
                    <Favorites />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/tales/:id/edit" 
                element={
                  <ProtectedRoute>
                    <EditTale />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/ai-planner" 
                element={
                  <ProtectedRoute>
                    <AITripPlanner />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/notifications" 
                element={
                  <ProtectedRoute>
                    <Notifications />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/settings" 
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </main>

          <Footer />
          <AmbientAudioPlayer />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;

