import { Routes, Route } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import NotFound from './pages/NotFound'
import Doctors from './pages/Doctors'
import DoctorProfile from './pages/DoctorProfile'
import PatientDashboard from './pages/patient/PatientDashboard'
import MyAppointments from './pages/patient/MyAppointments'
import Billing from './pages/patient/Billing'
import MyReviews from './pages/patient/MyReviews'
import Profile from './pages/patient/Profile'
import DoctorDashboard from './pages/doctor/DoctorDashboard'
import DoctorAppointments from './pages/doctor/DoctorAppointments'
import DoctorAvailability from './pages/doctor/DoctorAvailability'
import DoctorReviews from './pages/doctor/DoctorReviews'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'
import AdminDoctors from './pages/admin/AdminDoctors'
import AdminSpecializations from './pages/admin/AdminSpecializations'
import AdminAppointments from './pages/admin/AdminAppointments'
import AdminBilling from './pages/admin/AdminBilling'
import AdminReviews from './pages/admin/AdminReviews'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<AppLayout />}>
        {/* Public browsing */}
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/doctors/:id" element={<DoctorProfile />} />

        {/* Patient */}
        <Route element={<ProtectedRoute roles={['PATIENT']} />}>
          <Route path="/patient-dashboard" element={<PatientDashboard />} />
          <Route path="/appointments" element={<MyAppointments />} />
          <Route path="/billing" element={<Billing />} />
          <Route path="/my-reviews" element={<MyReviews />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* Doctor */}
        <Route element={<ProtectedRoute roles={['DOCTOR']} />}>
          <Route path="/doctor" element={<DoctorDashboard />} />
          <Route path="/doctor/appointments" element={<DoctorAppointments />} />
          <Route path="/doctor/availability" element={<DoctorAvailability />} />
          <Route path="/doctor/reviews" element={<DoctorReviews />} />
        </Route>

        {/* Admin */}
        <Route element={<ProtectedRoute roles={['ADMIN']} />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/doctors" element={<AdminDoctors />} />
          <Route path="/admin/specializations" element={<AdminSpecializations />} />
          <Route path="/admin/appointments" element={<AdminAppointments />} />
          <Route path="/admin/billing" element={<AdminBilling />} />
          <Route path="/admin/reviews" element={<AdminReviews />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
