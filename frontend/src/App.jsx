import React from 'react'
import { Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Footer from './components/Footer'
import ErrorBoundary from './components/ErrorBoundary'
import RescueAI from './components/RescueAI'
import DashBoard from './pages/DashBoard'
import DonationsPage from './pages/DonationsPage'
import UsersPage from './pages/UsersPage'
import TasksPage from './pages/TasksPage'
import AboutPage from './pages/AboutPage'
import SettingsPage from './pages/SettingsPage'
import LoginPage from './pages/LoginPage'

const NotFoundPage = () => (
  <div className="bg-white border border-[#DCDAD0] rounded-xl p-8 max-w-lg mx-auto my-8 text-center space-y-3">
    <h1 className="text-2xl font-bold text-[#1B2A22]">Page not found</h1>
    <p className="text-sm text-[#526158]">
      The page you requested does not exist or may have moved.
    </p>
    <div className="flex justify-center gap-3 pt-2">
      <Link
        to="/dashboard"
        className="bg-[#265C40] hover:bg-[#1D4731] text-white text-sm font-semibold px-4 py-2 rounded-lg"
      >
        Go to Dashboard
      </Link>
      <Link
        to="/about"
        className="bg-[#EFEDE6] text-[#1B2A22] text-sm font-semibold px-4 py-2 rounded-lg"
      >
        About
      </Link>
    </div>
  </div>
)

const AppContent = () => {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  if (pathname === '/login') {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F3] text-[#1B2A22]">
      <Navbar />
      <div className="flex flex-col md:flex-row flex-1">
        <Sidebar />
        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">
          <ErrorBoundary key={pathname} onReset={() => navigate('/dashboard')}>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/dashboard" element={<ProtectedRoute><DashBoard /></ProtectedRoute>} />
              <Route path="/donations" element={<ProtectedRoute><DonationsPage /></ProtectedRoute>} />
              <Route path="/users" element={<ProtectedRoute><UsersPage /></ProtectedRoute>} />
              <Route path="/tasks" element={<ProtectedRoute><TasksPage /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </ErrorBoundary>
        </main>
      </div>
      <Footer />
      <RescueAI />
    </div>
  )
}

const App = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
)

export default App
