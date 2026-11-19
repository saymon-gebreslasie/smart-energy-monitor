import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Appliances from './pages/Appliances.jsx'
import Estimator from './pages/Estimator.jsx'
import Insights from './pages/Insights.jsx'
import Help from './pages/Help.jsx'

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
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  )
}
