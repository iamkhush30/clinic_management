import React, { useEffect, useMemo, useState } from 'react';
import { receptionistService } from '../../services/api';

const ReceptionistQueue = () => {
  const [queue, setQueue] = useState([]);
  const [error, setError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const normalizeStatus = (status) => String(status || '').replace(/_/g, '-').toLowerCase();

  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);

  const normalizeQueue = (response) => {
    const body = response?.data ?? response;
    const candidates = [
      body?.items,
      body?.data?.items,
      body?.queue,
      body?.data?.queue,
      body?.results,
      body?.data?.results,
      body?.data,
      body
    ];
    const list = candidates.find((value) => Array.isArray(value));
    if (!Array.isArray(list)) {
      return [];
    }

    return list.map((item) => ({
      id: item?.id,
      token: String(item?.tokenNumber ?? '-'),
      name: item?.appointment?.patient?.name || item?.patientName || 'Unknown',
      phone: item?.appointment?.patient?.phone || '-',
      reason: item?.appointment?.reason || item?.appointment?.symptoms || 'Not available',
      status: normalizeStatus(item?.status)
    }));
  };

  const loadQueue = async (dateValue = selectedDate) => {
    try {
      setError('');
      const response = await receptionistService.getQueue(dateValue);
      setQueue(normalizeQueue(response));
    } catch (err) {
      const message = err?.response?.data?.message || err?.response?.data?.error || 'Unable to load queue.';
      setError(Array.isArray(message) ? message.join(', ') : String(message));
      setQueue([]);
    }
  };

  useEffect(() => {
    const timerId = setTimeout(() => {
      loadQueue(selectedDate);
    }, 0);
    return () => clearTimeout(timerId);
  }, [selectedDate]);

  const updateStatus = async (id, newStatus) => {
    try {
      setIsUpdating(true);
      setError('');
      await receptionistService.updateStatus(id, newStatus);
      await loadQueue();
    } catch (err) {
      const message = err?.response?.data?.message || err?.response?.data?.error || 'Unable to update status.';
      setError(Array.isArray(message) ? message.join(', ') : String(message));
    } finally {
      setIsUpdating(false);
    }
  };

  const statusColors = {
    waiting: '#5d6775',
    'in-progress': '#2d6a4f',
    done: '#1a4731',
    skipped: '#b45309',
  };

  const statusLabel = useMemo(() => {
    return (value) => String(value || '').replace(/_/g, ' ');
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Patient Queue</h1>
          <p className="text-sm text-[#5d6775] mt-1">Manage today's walk-in patients.</p>
          {error && <p className="text-sm text-[#c24141] mt-2">{error}</p>}
        </div>
        <div className="flex gap-2">
          <input type="date" className="input" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
          <button onClick={() => loadQueue(selectedDate)} className="btn border border-[#d7dde5] bg-white" disabled={isUpdating}>Refresh</button>
        </div>
      </div>


      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-5"><p className="text-xs text-[#5d6775]">Total today</p><p className="text-2xl font-semibold mt-1">{queue.length}</p></div>
        <div className="card p-5"><p className="text-xs text-[#5d6775]">Waiting</p><p className="text-2xl font-semibold mt-1">{queue.filter(p => p.status === 'waiting').length}</p></div>
        <div className="card p-5"><p className="text-xs text-[#5d6775]">Done</p><p className="text-2xl font-semibold mt-1">{queue.filter(p => p.status === 'done').length}</p></div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f2f5f9] text-[#5d6775]">
              <tr>
                <th className="px-5 py-3">Token</th>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">Reason</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((item) => (
                <tr key={item.id} className="border-t border-[#e5eaf1]">
                  <td className="px-5 py-4 font-medium">#{item.token}</td>
                  <td className="px-5 py-4">{item.name}</td>
                  <td className="px-5 py-4 text-[#5d6775]">{item.phone}</td>
                  <td className="px-5 py-4 text-[#5d6775]">{item.reason}</td>
                  <td className="px-5 py-4">
                    <span className="text-xs uppercase font-medium" style={{ color: statusColors[item.status] || '#5d6775' }}>{statusLabel(item.status)}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      {item.status === 'waiting' && (
                        <>
                          <button onClick={() => updateStatus(item.id, 'in-progress')} className="btn btn-primary" disabled={isUpdating}>Call</button>
                          <button onClick={() => updateStatus(item.id, 'skipped')} className="btn border border-[#d7dde5] bg-white" disabled={isUpdating}>Skip</button>
                        </>
                      )}
                      {item.status === 'skipped' && (
                        <button onClick={() => updateStatus(item.id, 'in-progress')} className="btn border border-[#d7dde5] bg-white" disabled={isUpdating}>Reset</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {queue.length === 0 && (
                <tr className="border-t border-[#e5eaf1]">
                  <td colSpan={6} className="px-5 py-6 text-center text-sm text-[#5d6775]">No queue entries for today.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReceptionistQueue;
