import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Appliances from './pages/Appliances.jsx'
import Estimator from './pages/Estimator.jsx'
import Insights from './pages/Insights.jsx'
import Help from './pages/Help.jsx'
import Start from './pages/Start.jsx'
import AuthPage from './pages/AuthPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="appliances" element={<Appliances />} />
        <Route path="estimator" element={<Estimator />} />
        <Route path="insights" element={<Insights />} />
        <Route path="help" element={<Help />} />
        <Route path="start" element={<Start />} />
        <Route path="signin" element={<AuthPage mode="signin" />} />
        <Route path="signup" element={<AuthPage mode="signup" />} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  )
}
