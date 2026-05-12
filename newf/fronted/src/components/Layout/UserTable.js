import React from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';

function UserTable({ users, onUserDeleted, onRoleChanged }) {
  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      await axios.delete(`/api/admin/users/${userId}`);
      toast.success('User deleted successfully.');
      onUserDeleted(userId);
    } catch (error) {
      toast.error('Failed to delete user.');
      console.error(error);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await axios.patch(`/api/admin/users/${userId}/role`, { role: newRole });
      toast.success('User role updated.');
      onRoleChanged(userId, newRole);
    } catch (error) {
      toast.error('Failed to update role.');
      console.error(error);
    }
  };

  if (!users || users.length === 0) {
    return <div className="empty-state mt-4">No users found.</div>;
  }

  return (
    <div className="surface-card-strong mt-4 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/60 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-slate-900/60">
            {users.map((user) => (
              <tr key={user._id} className="border-b border-slate-800/80 text-sm text-slate-400">
                <td className="px-6 py-5 font-semibold text-slate-100">{user.name}</td>
                <td className="px-6 py-5">{user.email}</td>
                <td className="px-6 py-5">
                  <select
                    value={user.role}
                    onChange={(event) => handleRoleChange(user._id, event.target.value)}
                    className="w-[170px] px-4 py-3"
                  >
                    <option value="jobseeker">Job Seeker</option>
                    <option value="employer">Employer</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="px-6 py-5">
                  <button
                    onClick={() => handleDelete(user._id)}
                    className="rounded-full border border-red-700/50 bg-red-900/40 px-3 py-2 text-xs font-semibold text-red-300 transition hover:border-red-300 hover:bg-red-100"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default UserTable;
