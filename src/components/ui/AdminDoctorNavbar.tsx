import React from 'react';
import { Link } from 'react-router-dom';

const AdminDoctorNavbar: React.FC<{ role: 'admin' | 'doctor' }> = ({ role }) => {
  return (
    <nav className="bg-orange-600 text-white px-6 py-4 flex items-center justify-between shadow-md">
      <div className="font-bold text-xl">MediBot Admin Panel</div>
      <div className="flex gap-6">
        <Link to="/patients" className="hover:underline">Patients</Link>
        {role === 'admin' && <Link to="/doctors" className="hover:underline">Doctors</Link>}
        {(role === 'admin' || role === 'doctor') && <Link to="/add-patient" className="hover:underline">Add Patient</Link>}
        {role === 'admin' && <Link to="/add-doctor" className="hover:underline">Add Doctor</Link>}
        {role === 'admin' && <Link to="/menus" className="hover:underline">Menus</Link>}
        {role === 'admin' && <Link to="/roles" className="hover:underline">Roles</Link>}
        <Link to="/all-chats" className="hover:underline">All Patients' Chats</Link>
      </div>
    </nav>
  );
};

export default AdminDoctorNavbar;
