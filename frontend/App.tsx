import { Routes, Route, Navigate } from 'react-router-dom'
import { AdminProvider } from './context/AdminContext'

// Public pages
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Search from './pages/Search'
import Program from './pages/Program'

// Admin pages
import AdminHome from './pages/admin/AdminHome'
import AdminOrders from './pages/admin/AdminOrders'
import AdminNewOrder from './pages/admin/AdminNewOrder'
import AdminStands from './pages/admin/AdminStands'
import AdminProducts from './pages/admin/AdminProducts'
import AdminArticles from './pages/admin/AdminArticles'
import AdminProgram from './pages/admin/AdminProgram'
import AdminHistory from './pages/admin/AdminHistory'
import AdminSettings from './pages/admin/AdminSettings'

export default function App() {
  return (
    <AdminProvider>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/cerca" element={<Search />} />
        <Route path="/programma" element={<Program />} />

        {/* Admin routes */}
        <Route path="/admin" element={<AdminHome />} />
        <Route path="/admin/ordini" element={<AdminOrders />} />
        <Route path="/admin/nuovo-ordine" element={<AdminNewOrder />} />
        <Route path="/admin/stand" element={<AdminStands />} />
        <Route path="/admin/prodotti" element={<AdminProducts />} />
        <Route path="/admin/articoli" element={<AdminArticles />} />
        <Route path="/admin/programma" element={<AdminProgram />} />
        <Route path="/admin/storico" element={<AdminHistory />} />
        <Route path="/admin/impostazioni" element={<AdminSettings />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AdminProvider>
  )
}
