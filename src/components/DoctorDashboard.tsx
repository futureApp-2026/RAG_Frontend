import React from 'react';
import { Link } from 'react-router-dom';

const DoctorDashboard: React.FC = () => {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Doctor Dashboard</h2>
      <p className="mb-4">View patients, appointments, and medical records.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        <div className="bg-blue-50 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">My Appointments</h3>
          <p className="text-gray-600 mb-4">View and manage your appointments</p>
          <Link to="/doctor/appointments" className="text-blue-600 hover:text-blue-800 font-medium">
            View Appointments →
          </Link>
        </div>
        
        <div className="bg-green-50 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Patient Records</h3>
          <p className="text-gray-600 mb-4">Access patient medical records</p>
          <Link to="/doctor/patients" className="text-green-600 hover:text-green-800 font-medium">
            View Patients →
          </Link>
        </div>
        
        <div className="bg-purple-50 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Prescriptions</h3>
          <p className="text-gray-600 mb-4">Manage patient prescriptions</p>
          <Link to="/doctor/prescriptions" className="text-purple-600 hover:text-purple-800 font-medium">
            Manage Prescriptions →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;