// import React from 'react';
// import { render, screen } from '@testing-library/react';
// import App from './App';

// test('renders learn react link', () => {
//   render(<App />);
//   const linkElement = screen.getByText(/learn react/i);
//   expect(linkElement).toBeInTheDocument();
// });

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';

// Admin components
import AdminDashboard from './components/AdminDashboard';
import UserManagement from './components/admin/UserManagement';
import SystemReports from './components/admin/SystemReports';
import AdminSettings from './components/admin/AdminSettings';

// Doctor components
import DoctorDashboard from './components/DoctorDashboard';
import DoctorAppointments from './components/doctor/DoctorAppointments';
import PatientRecords from './components/doctor/PatientRecords';
import DoctorPrescriptions from './components/doctor/DoctorPrescriptions';

// Patient components
import PatientDashboard from './components/PatientDashboard';
import PatientAppointments from './components/patient/PatientAppointments';
import MedicalHistory from './components/patient/MedicalHistory';
import PatientPrescriptions from './components/patient/PatientPrescriptions';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        
        {/* Admin routes */}
        <Route path="/admin" element={
          <ProtectedRoute requiredRole="admin">
            <Navigate to="/admin/dashboard" replace />
          </ProtectedRoute>
        } />
        
        <Route path="/admin/dashboard" element={
          <ProtectedRoute requiredRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/admin/users" element={
          <ProtectedRoute requiredRole="admin">
            <UserManagement />
          </ProtectedRoute>
        } />
        
        <Route path="/admin/reports" element={
          <ProtectedRoute requiredRole="admin">
            <SystemReports />
          </ProtectedRoute>
        } />
        
        <Route path="/admin/settings" element={
          <ProtectedRoute requiredRole="admin">
            <AdminSettings />
          </ProtectedRoute>
        } />
        
        {/* Doctor routes */}
        <Route path="/doctor" element={
          <ProtectedRoute requiredRole="doctor">
            <Navigate to="/doctor/dashboard" replace />
          </ProtectedRoute>
        } />
        
        <Route path="/doctor/dashboard" element={
          <ProtectedRoute requiredRole="doctor">
            <DoctorDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/doctor/appointments" element={
          <ProtectedRoute requiredRole="doctor">
            <DoctorAppointments />
          </ProtectedRoute>
        } />
        
        <Route path="/doctor/patients" element={
          <ProtectedRoute requiredRole="doctor">
            <PatientRecords />
          </ProtectedRoute>
        } />
        
        <Route path="/doctor/prescriptions" element={
          <ProtectedRoute requiredRole="doctor">
            <DoctorPrescriptions />
          </ProtectedRoute>
        } />
        
        {/* Patient routes */}
        <Route path="/patient" element={
          <ProtectedRoute requiredRole="patient">
            <Navigate to="/patient/dashboard" replace />
          </ProtectedRoute>
        } />
        
        <Route path="/patient/dashboard" element={
          <ProtectedRoute requiredRole="patient">
            <PatientDashboard />
          </ProtectedRoute>
        } />
        
       <Route path="/patient/appointments" element={
  <ProtectedRoute requiredRole="patient">
    <PatientAppointments />
  </ProtectedRoute>
} />
        
        <Route path="/patient/history" element={
          <ProtectedRoute requiredRole="patient">
            <MedicalHistory />
          </ProtectedRoute>
        } />
        
        <Route path="/patient/prescriptions" element={
          <ProtectedRoute requiredRole="patient">
            <PatientPrescriptions />
          </ProtectedRoute>
        } />
        
        {/* Legacy dashboard route (optional - for backward compatibility) */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        
        {/* Redirect root to login */}
        <Route path="/" element={<Navigate to="/login" />} />
        
        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
};

export default App;