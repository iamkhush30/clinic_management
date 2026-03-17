import React, { useEffect, useMemo, useState } from 'react';
import { patientService } from '../../services/api';

const MyAppointments = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [reports, setReports] = useState([]);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState('');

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
      id: item?.id || item?._id || `${item?.appointmentDate || ''}-${item?.timeSlot || ''}`,
      doctor: item?.doctorName || item?.doctor?.name || 'Not assigned',
      specialty: item?.specialty || item?.doctor?.specialty || 'Not available',
      date: item?.appointmentDate || item?.date || '-',
      time: item?.timeSlot || item?.time || '-',
      status: item?.status || 'queued',
      token: item?.queueEntry?.tokenNumber || item?.tokenNumber || item?.token || '-',
      queueStatus: item?.queueEntry?.status || item?.status || '-'
    }));
  };

  const extractList = (response, key) => {
    const body = response?.data ?? response;
    const candidates = [
      body?.[key],
      body?.data?.[key],
      body?.items,
      body?.data?.items,
      body?.results,
      body?.data?.results,
      body?.data,
      body
    ];
    const list = candidates.find((value) => Array.isArray(value));
    return Array.isArray(list) ? list : [];
  };

  const loadDetail = async (id) => {
    try {
      const response = await patientService.getAppointmentDetail(id);
      const body = response?.data ?? response;
      setSelectedDetail(body?.appointment || body?.data?.appointment || body?.data || body);
      setSelectedId(id);
    } catch {
      setSelectedDetail(null);
      setSelectedId(id);
    }
  };

  useEffect(() => {
    const timerId = setTimeout(async () => {
      try {
        const [appointmentsRes, prescriptionsRes, reportsRes] = await Promise.allSettled([
          patientService.getMyAppointments(),
          patientService.getMyPrescriptions(),
          patientService.getMyReports()
        ]);

        if (appointmentsRes.status === 'fulfilled') {
          const normalized = normalizeAppointments(appointmentsRes.value);
          setAppointments(normalized);
        } else {
          setAppointments([]);
        }

        if (prescriptionsRes.status === 'fulfilled') {
          setPrescriptions(extractList(prescriptionsRes.value, 'prescriptions'));
        } else {
          setPrescriptions([]);
        }

        if (reportsRes.status === 'fulfilled') {
          setReports(extractList(reportsRes.value, 'reports'));
        } else {
          setReports([]);
        }
      } catch (err) {
        const message = err?.response?.data?.message || err?.response?.data?.error || 'Unable to load appointments.';
        setError(Array.isArray(message) ? message.join(', ') : String(message));
        setAppointments([]);
      }
    }, 0);
    return () => clearTimeout(timerId);
  }, []);

  const filteredAppointments = appointments.filter((apt) => {
    const key = `${apt.doctor} ${apt.status}`.toLowerCase();
    return key.includes(searchTerm.toLowerCase());
  });

  const completedCount = useMemo(
    () => appointments.filter((apt) => apt.status.toLowerCase() === 'done').length,
    [appointments]
  );

  const canceledCount = useMemo(
    () => appointments.filter((apt) => apt.status.toLowerCase() === 'canceled').length,
    [appointments]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">My Appointments</h1>
        <p className="text-sm text-[#5d6775] mt-1">History and current queue status.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card p-5"><p className="text-xs text-[#5d6775]">Completed</p><p className="text-2xl font-semibold mt-1">{completedCount}</p></div>
        <div className="card p-4"><p className="text-xs text-[#5d6775]">Canceled</p><p className="text-2xl font-semibold mt-1">{canceledCount}</p></div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-[#e5eaf1]">
          <input
            type="text"
            className="input"
            placeholder="Search by doctor or status"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f2f5f9] text-[#5d6775]">
              <tr>
                <th className="px-5 py-3">Doctor</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Token</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.map((apt) => (
                <tr key={apt.id} className={`border-t border-[#e5eaf1] cursor-pointer ${selectedId === apt.id ? 'bg-[#edf5f0]' : ''}`} onClick={() => loadDetail(apt.id)}>
                  <td className="px-5 py-4">
                    <p className="font-medium">{apt.doctor}</p>
                    <p className="text-xs text-[#5d6775] mt-1">{apt.specialty}</p>
                  </td>
                  <td className="px-5 py-4 text-[#5d6775]">{apt.date} {apt.time}</td>
                  <td className="px-5 py-4">#{apt.token}</td>
                  <td className="px-5 py-4 uppercase text-xs text-[#5d6775]">{String(apt.queueStatus).replace(/_/g, '-')}</td>
                </tr>
              ))}
              {filteredAppointments.length === 0 && (
                <tr className="border-t border-[#e5eaf1]">
                  <td colSpan={4} className="px-5 py-6 text-center text-sm text-[#5d6775]">
                    {error || 'No appointments found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card p-4">
          <h2 className="text-base font-semibold">Appointment Detail</h2>
          {selectedDetail ? (
            <div className="text-sm text-[#5d6775] mt-3 space-y-2">
              <p>Status: {String(selectedDetail?.status || '-').replace(/_/g, '-')}</p>
              <p>Diagnosis: {selectedDetail?.report?.diagnosis || selectedDetail?.diagnosis || '-'}</p>
              <p>Report remarks: {selectedDetail?.report?.remarks || '-'}</p>
              <p>Prescription notes: {selectedDetail?.prescription?.notes || '-'}</p>
            </div>
          ) : (
            <p className="text-sm text-[#5d6775] mt-3">Select an appointment row to view details.</p>
          )}
        </div>

        <div className="card p-4">
          <h2 className="text-base font-semibold">My Docs</h2>
          <div className="text-sm text-[#5d6775] mt-3 space-y-2">
            <p>Prescriptions: {prescriptions.length}</p>
            <p>Reports: {reports.length}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyAppointments;
