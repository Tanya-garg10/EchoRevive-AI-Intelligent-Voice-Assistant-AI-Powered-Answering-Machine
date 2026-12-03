import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './contexts/ThemeContext'
import { AuthProvider } from './contexts/AuthContext'
import AppShell from './components/layout/AppShell'
import LandingPage from './pages/LandingPage'
import Overview from './pages/Overview'
import VoiceInbox from './pages/VoiceInbox'
import RecordingStudio from './pages/RecordingStudio'
import AIIntelligence from './pages/AIIntelligence'
import AgentCenter from './pages/AgentCenter'
import SmartTasks from './pages/SmartTasks'
import ResponseStudio from './pages/ResponseStudio'
import MemoryGraph from './pages/MemoryGraph'
import Analytics from './pages/Analytics'
import RetroRevival from './pages/RetroRevival'
import Settings from './pages/Settings'
import Login from './pages/Login'
import Register from './pages/Register'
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

            {/* Protected app routes */}
            <Route path="/app" element={<AppShell />}>
              <Route index element={<Overview />} />
              <Route path="inbox" element={<VoiceInbox />} />
              <Route path="recording" element={<RecordingStudio />} />
              <Route path="intelligence" element={<AIIntelligence />} />
              <Route path="agents" element={<AgentCenter />} />
              <Route path="tasks" element={<SmartTasks />} />
              <Route path="responses" element={<ResponseStudio />} />
              <Route path="memory" element={<MemoryGraph />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="retro" element={<RetroRevival />} />
              <Route path="settings" element={<Settings />} />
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
