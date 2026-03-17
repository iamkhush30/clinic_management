import React from 'react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const stats = [
    { label: 'Total patients', value: '1284' },
    { label: 'Active doctors', value: '18' },
    { label: 'Avg wait time', value: '24m' },
    { label: 'Pending reports', value: '42' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
          <p className="text-sm text-[#5d6775] mt-1">Quick overview for today's work.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn border border-[#d7dde5] bg-white">Analytics</button>
          <button onClick={() => navigate('/admin/users')} className="btn btn-primary">Add user</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={stat.label} className={`card ${i % 2 === 0 ? 'p-4' : 'p-5'}`}>
            <p className="text-xs text-[#5d6775] uppercase">{stat.label}</p>
            <p className="text-2xl font-semibold mt-2">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="card p-4">
          <h2 className="text-lg font-semibold mb-3">Quick actions</h2>
          <div className="grid grid-cols-1 gap-2">
            <button onClick={() => navigate('/admin/users')} className="btn border border-[#d7dde5] bg-white justify-start">Manage users</button>
            <button className="btn border border-[#d7dde5] bg-white justify-start">Open reports</button>
            <button onClick={() => navigate('/admin/settings')} className="btn border border-[#d7dde5] bg-white justify-start">Clinic settings</button>
          </div>
          <div className="mt-5 pt-4 border-t border-[#e5eaf1] text-sm text-[#5d6775]">
            <p>API server: online</p>
            <p className="mt-1">Database: connected</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
