import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './contexts/ThemeContext'
import { AuthProvider } from './contexts/AuthContext'
import Layout from './components/layout/Layout'
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import VoicemailInbox from './pages/VoicemailInbox'
import RecordingStudio from './pages/RecordingStudio'
import Login from './pages/Login'
import Register from './pages/Register'
import TestConnection from './pages/TestConnection'
import ProtectedRoute from './components/auth/ProtectedRoute'
import NotFound from './pages/NotFound'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/test" element={<TestConnection />} />

            {/* Protected routes */}
            <Route path="/app" element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<Dashboard />} />
              <Route path="messages" element={<VoicemailInbox />} />
              <Route path="recording" element={<RecordingStudio />} />
              <Route path="tasks" element={<div>Task Center</div>} />
              <Route path="conversations" element={<div>Conversation Memory</div>} />
              <Route path="settings" element={<div>Settings</div>} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
