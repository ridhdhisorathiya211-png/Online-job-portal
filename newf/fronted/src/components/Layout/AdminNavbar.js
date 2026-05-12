import React from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext'; // Your Auth Context

function AdminNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout(); // Clear auth context
    localStorage.removeItem('token'); // Clear stored token
    toast.success('Logged out successfully.');
    navigate('/admin/login');
  };

  return (
    <nav className="bg-slate-900 shadow px-6 py-4 flex justify-between items-center">
      <div>
        <h1 className="text-xl font-bold text-gray-800">Admin Panel</h1>
      </div>
      <div className="flex items-center space-x-4">
        {user && (
          <span className="text-gray-700 font-medium">Hello, {user.name}</span>
        )}
        <button
          onClick={handleLogout}
          className="bg-red-900/400 text-white px-3 py-1 rounded hover:bg-red-600 transition"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default AdminNavbar;