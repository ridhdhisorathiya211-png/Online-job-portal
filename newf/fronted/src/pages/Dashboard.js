import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

function Dashboard() {
  const sidebarItems = [
    { name: 'Manage Users', path: '/admin/manage-users' },
    { name: 'Manage Employers', path: '/admin/manage-employers' },
    { name: 'All Jobs', path: '/admin/all-jobs' },
    { name: 'Job Moderation', path: '/admin/job-moderation' },
    { name: 'Reports', path: '/admin/reports' },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 shadow-md p-6">
        <h1 className="text-2xl font-bold mb-8">Admin Dashboard</h1>
        <nav className="flex flex-col space-y-3">
          {sidebarItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `px-4 py-2 rounded hover:bg-gray-200 transition ${
                  isActive ? 'bg-blue-900/400 text-white' : 'text-gray-700'
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8">
        <Outlet /> {/* Render the selected admin page */}
      </div>
    </div>
  );
}

export default Dashboard;