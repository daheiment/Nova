import { Routes, Route, Navigate } from 'react-router-dom'
import { NovaProvider } from './store/NovaContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import AimPage from './pages/AimPage'
import MousePage from './pages/MousePage'
import TargetPage from './pages/TargetPage'
import ProfilesPage from './pages/ProfilesPage'
import SettingsPage from './pages/SettingsPage'
import AssistantPage from './pages/AssistantPage'

export default function App(): JSX.Element {
  return (
    <NovaProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/aim" element={<AimPage />} />
          <Route path="/mouse" element={<MousePage />} />
          <Route path="/target" element={<TargetPage />} />
          <Route path="/profiles" element={<ProfilesPage />} />
          <Route path="/assistant" element={<AssistantPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </Layout>
    </NovaProvider>
  )
}
