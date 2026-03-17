import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import Login from './pages/Login';
import Layout from './components/Layout';

import UserManagement from './pages/admin/UserManagement';
import BookAppointment from './pages/patient/BookAppointment';
import ReceptionistQueue from './pages/receptionist/Queue';
import DoctorQueue from './pages/doctor/Queue';

import MyAppointments from './pages/patient/MyAppointments';
import ClinicSettings from './pages/admin/ClinicSettings';
    
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to={`/${user.role}`} />;
  return <Layout>{children}</Layout>;
};

const App = () => {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path="/" element={<Login />} />

                    <Route path="/admin" element={<Navigate to="/admin/users" />} />
                    <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><UserManagement /></ProtectedRoute>} />
                    <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['admin']}><ClinicSettings /></ProtectedRoute>} />

                    <Route path="/patient" element={<Navigate to="/patient/book" />} />
                    <Route path="/patient/book" element={<ProtectedRoute allowedRoles={['patient']}><BookAppointment /></ProtectedRoute>} />
                    <Route path="/patient/appointments" element={<ProtectedRoute allowedRoles={['patient']}><MyAppointments /></ProtectedRoute>} />

                    <Route path="/receptionist" element={<ProtectedRoute allowedRoles={['receptionist']}><ReceptionistQueue /></ProtectedRoute>} />
                    <Route path="/receptionist/queue" element={<ProtectedRoute allowedRoles={['receptionist']}><ReceptionistQueue /></ProtectedRoute>} />

                    <Route path="/doctor" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorQueue /></ProtectedRoute>} />
                    <Route path="/doctor/queue" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorQueue /></ProtectedRoute>} />

                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
};


export default App;
