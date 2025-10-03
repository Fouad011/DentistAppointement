import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import CreateAppointment from './pages/CreateAppointment.jsx'
import AppointmentsList from './pages/AppointmentsList.jsx'

export default function App() {
  const { pathname } = useLocation()
  const isCreate = pathname === '/'
  const isList = pathname.startsWith('/appointments')

  return (
    <>
      {/* Top Nav */}
      <div className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 py-3 flex items-center justify-between">
          <div className="font-bold text-slate-800">🦷 Dentist App</div>
          <div className="flex gap-2">
            <NavLink to="/" className={`px-3 py-2 rounded-xl text-sm border ${isCreate ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'}`}>Create</NavLink>
            <NavLink to="/appointments" className={`px-3 py-2 rounded-xl text-sm border ${isList ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'}`}>List</NavLink>
          </div>
        </div>
      </div>

      {/* Page */}
      <div className="mx-auto max-w-3xl px-4 py-4">
        <Routes>
          <Route path="/" element={<CreateAppointment />} />
          <Route path="/appointments" element={<AppointmentsList />} />
        </Routes>
      </div>
    </>
  )
}
