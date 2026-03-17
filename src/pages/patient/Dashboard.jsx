import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientService } from '../../services/api';

const PatientDashboard = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);

  const normalizeAppointments = (response) => {
    const body = response?.data ?? response;
    const candidates = [
      body?.appointments,
      body?.data?.appointments,
      body?.items,
      body?.data?.items,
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
      id: item?.id || item?._id || `${item?.date || ''}-${item?.time || ''}`,
      doctor: item?.doctorName || item?.doctor?.name || 'Not assigned',
      specialty: item?.specialty || item?.doctor?.specialty || 'Not available',
      date: item?.date || '-',
      time: item?.time || '-',
      token: item?.tokenNumber || item?.token || '-',
      status: item?.status || 'queued'
    }));
  };

  useEffect(() => {
    const timerId = setTimeout(async () => {
      try {
        const response = await patientService.getMyAppointments();
        setAppointments(normalizeAppointments(response));
      } catch {
        setAppointments([]);
      }
    }, 0);
    return () => clearTimeout(timerId);
  }, []);

  const recentVisits = useMemo(() => appointments.slice(0, 2), [appointments]);
  const nextVisit = useMemo(
    () => appointments.find((item) => ['queued', 'in_progress', 'waiting'].includes(String(item.status).toLowerCase())),
    [appointments]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Patient Dashboard</h1>
          <p className="text-sm text-[#5d6775] mt-1">Your recent records and next appointment.</p>
        </div>
        <button onClick={() => navigate('/patient/book')} className="btn btn-primary">Book appointment</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card p-5">
          <h2 className="text-lg font-semibold mb-3">Recent visits</h2>
          {recentVisits.length > 0 ? (
            <div className="space-y-3">
              {recentVisits.map((visit) => (
                <div key={visit.id} className="border border-[#d7dde5] rounded-md p-4">
                  <p className="font-medium">{visit.doctor}</p>
                  <p className="text-sm text-[#5d6775] mt-1">{visit.specialty} - {visit.date}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#5d6775]">No recent visits.</p>
          )}
        </div>

        <div className="card p-4">
          <h2 className="text-lg font-semibold mb-3">Summary</h2>
          {nextVisit ? (
            <div className="text-sm space-y-2">
              <p>Next visit: {nextVisit.date}</p>
              <p>Token: #{nextVisit.token}</p>
              <p>Status: {nextVisit.status}</p>
            </div>
          ) : (
            <p className="text-sm text-[#5d6775]">No upcoming visit.</p>
          )}
          <button onClick={() => navigate('/patient/appointments')} className="btn border border-[#d7dde5] bg-white w-full mt-4">Open appointments</button>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
