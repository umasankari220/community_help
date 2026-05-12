import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiHome, FiUsers, FiSettings, FiLogOut, FiBriefcase } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const Sidebar = ({ role = "admin" }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const adminLinks = [
    { name: 'Dashboard', path: '/admin', icon: <FiHome /> },
    { name: 'Users & Providers', path: '/admin/users', icon: <FiUsers /> },
    { name: 'Services', path: '/admin/services', icon: <FiBriefcase /> },
    { name: 'Settings', path: '/admin/settings', icon: <FiSettings /> },
  ];

  const providerLinks = [
    { name: 'Dashboard', path: '/provider', icon: <FiHome /> },
    { name: 'My Services', path: '/provider/services', icon: <FiBriefcase /> },
    { name: 'Settings', path: '/provider/settings', icon: <FiSettings /> },
  ];

  const links = role === 'admin' ? adminLinks : providerLinks;

  return (
    <div className="w-64 bg-white border-r min-h-screen flex flex-col">
      <div className="p-6">
        <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-transparent bg-clip-text">
          {role === 'admin' ? 'Admin Portal' : 'Provider Portal'}
        </h2>
      </div>
      
      <nav className="flex-1 px-4 space-y-2">
        {links.map((link) => (
          <NavLink
            key={link.name}
            to={link.path}
            end={link.path === '/admin' || link.path === '/provider'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                isActive 
                  ? 'bg-blue-50 text-blue-600 font-medium' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            {link.icon}
            {link.name}
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t">
        <button
          onClick={() => {
            logout();
            navigate('/login', { replace: true });
          }}
          className="flex items-center gap-3 px-4 py-3 w-full text-left text-red-600 hover:bg-red-50 rounded-xl transition-colors"
        >
          <FiLogOut />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;