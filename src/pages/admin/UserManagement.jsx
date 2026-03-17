import React, { useCallback, useEffect, useState } from 'react';
import { adminService } from '../../services/api';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'patient', password: '' });
  const [submitError, setSubmitError] = useState('');

  const mapUser = (item) => ({
    id: item?.id || item?._id,
    name: item?.name || item?.fullName || 'Unknown',
    email: item?.email || '-',
    role: item?.role || 'patient',
    joined: (item?.joined || item?.createdAt || new Date().toISOString()).toString().split('T')[0]
  });

  const extractUsers = (response) => {
    const body = response?.data ?? response;
    const candidates = [
      body?.users,
      body?.data?.users,
      body?.items,
      body?.data?.items,
      body?.docs,
      body?.data?.docs,
      body?.results,
      body?.data?.results,
      body?.data,
      body
    ];
    const usersArray = candidates.find((value) => Array.isArray(value));
    return Array.isArray(usersArray) ? usersArray : [];
  };

  const loadUsers = useCallback(async () => {
    const firstResponse = await adminService.getUsers({ page: 1, limit: 500 });
    const firstUsers = extractUsers(firstResponse);
    const firstBody = firstResponse?.data || {};
    const totalPages = Number(firstBody?.totalPages || firstBody?.data?.totalPages || 1);

    let allUsers = [...firstUsers];

    if (totalPages > 1) {
      const pageRequests = [];
      for (let page = 2; page <= totalPages; page += 1) {
        pageRequests.push(adminService.getUsers({ page, limit: 500 }));
      }
      const pageResponses = await Promise.all(pageRequests);
      pageResponses.forEach((pageResponse) => {
        allUsers = allUsers.concat(extractUsers(pageResponse));
      });
    }

    const uniqueUsers = Array.from(new Map(allUsers.map((u) => [u?.id || u?._id || u?.email, u])).values());
    const normalized = uniqueUsers.map(mapUser);
    setUsers(normalized);
  }, []);

  useEffect(() => {
    const timerId = setTimeout(() => {
      loadUsers();
    }, 0);
    return () => clearTimeout(timerId);
  }, [loadUsers]);

  const handleAddUser = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const name = newUser.name.trim();
    const email = newUser.email.trim();
    const password = newUser.password;

    if (name.length < 3) {
      setSubmitError('Name must be at least 3 characters.');
      return;
    }

    if (password.length < 6) {
      setSubmitError('Password must be at least 6 characters.');
      return;
    }

    try {
      await adminService.createUser({ ...newUser, name, email, password });
      setIsModalOpen(false);
      setNewUser({ name: '', email: '', role: 'patient', password: '' });
      await loadUsers();
    } catch (error) {
      const message = error?.response?.data?.message || error?.response?.data?.error || 'Unable to create user.';
      setSubmitError(Array.isArray(message) ? message.join(', ') : String(message));
    }
  };

  const handleDeleteUser = async (id) => {
    setSubmitError('');
    try {
      await adminService.deleteUser(id);
      await loadUsers();
    } catch (error) {
      const message = error?.response?.data?.message || error?.response?.data?.error || 'Unable to delete user.';
      setSubmitError(Array.isArray(message) ? message.join(', ') : String(message));
    }
  };

  const filteredUsers = users.filter(
    (u) => u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">User Management</h1>
          <p className="text-sm text-[#5d6775] mt-1">Manage doctors, reception staff, and patients.</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">Add new user</button>
      </div>

      <div className="flex flex-col md:flex-row gap-2">
        <input
          type="text"
          placeholder="Search by name or email"
          className="input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f2f5f9] text-[#5d6775]">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-t border-[#e5eaf1]">
                  <td className="px-5 py-3">{user.name}</td>
                  <td className="px-5 py-3 capitalize text-[#5d6775]">{user.role}</td>
                  <td className="px-5 py-3 text-[#5d6775]">{user.email}</td>
                  <td className="px-5 py-3 text-[#5d6775]">{user.joined}</td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => handleDeleteUser(user.id)} className="btn border border-[#d7dde5] bg-white">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/30" />
          <div className="relative z-10 w-full max-w-md card p-5">
            <h2 className="text-lg font-semibold mb-4">Create user</h2>
            <form onSubmit={handleAddUser} className="space-y-3">
              {submitError && <p className="text-sm text-[#c24141]">{submitError}</p>}
              <div>
                <label className="text-sm block mb-1">Full name</label>
                <input required minLength={3} type="text" className="input" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} />
              </div>
              <div>
                <label className="text-sm block mb-1">Role</label>
                <select className="input" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
                  <option value="patient">Patient</option>
                  <option value="doctor">Doctor</option>
                  <option value="receptionist">Receptionist</option>
                </select>
              </div>
              <div>
                <label className="text-sm block mb-1">Email</label>
                <input required type="email" className="input" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} />
              </div>
              <div>
                <label className="text-sm block mb-1">Password</label>
                <input required minLength={6} type="password" className="input" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn border border-[#d7dde5] bg-white w-full">Cancel</button>
                <button type="submit" className="btn btn-primary w-full">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
