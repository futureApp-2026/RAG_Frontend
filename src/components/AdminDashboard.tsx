import React from 'react';
import { Link } from 'react-router-dom';

const AdminDashboard: React.FC = () => {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Admin Dashboard</h2>
      <p className="mb-4">Manage users, view reports, and system settings.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        <div className="bg-blue-50 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">User Management</h3>
          <p className="text-gray-600 mb-4">Manage all users in the system</p>
          <Link to="/admin/users" className="text-blue-600 hover:text-blue-800 font-medium">
            Manage Users →
          </Link>
        </div>
        
        <div className="bg-green-50 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">System Reports</h3>
          <p className="text-gray-600 mb-4">View system analytics and reports</p>
          <Link to="/admin/reports" className="text-green-600 hover:text-green-800 font-medium">
            View Reports →
          </Link>
        </div>
        
        <div className="bg-purple-50 p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Settings</h3>
          <p className="text-gray-600 mb-4">Configure system settings</p>
          <Link to="/admin/settings" className="text-purple-600 hover:text-purple-800 font-medium">
            Settings →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;