import React from 'react';
import { MessageCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  role?: 'admin' | 'doctor' | 'patient';
}

const menuItems = {
  admin: [
    { to: '/patients', label: 'Patients' },
    { to: '/doctors', label: 'Doctors' },
    { to: '/add-patient', label: 'Add Patient' },
    { to: '/add-doctor', label: 'Add Doctor' },
    { to: '/menus', label: 'Menus' },
    { to: '/roles', label: 'Roles' },
    { to: '/all-chats', label: "All Patients' Chats" },
  ],
  doctor: [
    { to: '/patients', label: 'Patients' },
    { to: '/add-patient', label: 'Add Patient' },
    { to: '/all-chats', label: "All Patients' Chats" },
  ],
  patient: [],
};

const Header: React.FC<HeaderProps> = ({ title = 'MediBot', subtitle, role }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.clear();
    navigate('/login');
  };

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/60 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left side: Logo and title */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-[10px] flex items-center justify-center shadow-sm">
            <MessageCircle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-600">{title}</h1>
            {subtitle && <p className="text-gray-500 text-sm">{subtitle}</p>}
          </div>
        </div>

        {/* Center: Navigation menu */}
        {role && menuItems[role].length > 0 && (
          <nav className="flex gap-6">
            {menuItems[role].map(item => (
              <Link 
                key={item.to} 
                to={item.to} 
                className="text-orange-700 hover:underline font-medium transition duration-200"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        {/* Right side: User info and logout */}
        <div className="flex items-center space-x-4">
          {/* Uncomment and use when you have user data */}
          {/* 
          <span className="text-gray-700">
            Welcome, {userData?.name} ({userData?.role})
          </span>
          */}
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition duration-200 font-medium shadow-sm"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;