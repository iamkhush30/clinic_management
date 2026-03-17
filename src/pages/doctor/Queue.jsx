import React, { useEffect, useMemo, useState } from 'react';
import { doctorService } from '../../services/api';

const DoctorQueue = () => {
  const [queue, setQueue] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [notes, setNotes] = useState('');
  const [medicineForm, setMedicineForm] = useState({ name: '', dosage: '', duration: '' });
  const [medicines, setMedicines] = useState([]);
  const [reportForm, setReportForm] = useState({ diagnosis: '', testRecommended: '', remarks: '' });
  const [error, setError] = useState('');

  const normalizeStatus = (status) => String(status || '').replace(/_/g, '-').toLowerCase();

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
      name: item?.patientName || item?.appointment?.patient?.name || 'Unknown',
      age: item?.appointment?.patient?.age || '-',
      gender: item?.appointment?.patient?.gender || '-',
      reason: item?.appointment?.reason || item?.appointment?.symptoms || 'Not available',
      status: normalizeStatus(item?.status),
      appointmentId: item?.appointmentId || item?.appointment?.id || null
    }));
  };

  const loadQueue = async () => {
    try {
      setError('');
      const response = await doctorService.getTodayQueue();
      const normalized = normalizeQueue(response);
      setQueue(normalized);
      setSelectedPatient((current) => {
        if (!current) {
          return null;
        }
        return normalized.find((item) => item.id === current.id) || null;
      });
    } catch (err) {
      const message = err?.response?.data?.message || err?.response?.data?.error || 'Unable to load queue.';
      setError(Array.isArray(message) ? message.join(', ') : String(message));
      setQueue([]);
      setSelectedPatient(null);
    }
  };

  useEffect(() => {
    const timerId = setTimeout(() => {
      loadQueue();
    }, 0);
    return () => clearTimeout(timerId);
  }, []);

  const handleSelectPatient = (patient) => {
    setSelectedPatient(patient);
    setNotes('');
    setMedicineForm({ name: '', dosage: '', duration: '' });
    setMedicines([]);
    setReportForm({ diagnosis: '', testRecommended: '', remarks: '' });
  };

  const handleAddMedicine = () => {
    if (!medicineForm.name.trim() || !medicineForm.dosage.trim() || !medicineForm.duration.trim()) {
      return;
    }
    setMedicines([...medicines, {
      name: medicineForm.name.trim(),
      dosage: medicineForm.dosage.trim(),
      duration: medicineForm.duration.trim()
    }]);
    setMedicineForm({ name: '', dosage: '', duration: '' });
  };

  const handleComplete = async () => {
    if (!selectedPatient) { return; }
    try {
      if (selectedPatient.appointmentId && medicines.length > 0) {
        await doctorService.addPrescription(selectedPatient.appointmentId, {
          medicines,
          notes: notes.trim() || undefined
        });
      }
      if (selectedPatient.appointmentId && reportForm.diagnosis.trim()) {
        await doctorService.addReport(selectedPatient.appointmentId, {
          diagnosis: reportForm.diagnosis.trim(),
          testRecommended: reportForm.testRecommended.trim() || undefined,
          remarks: reportForm.remarks.trim() || undefined
        });
      }
      await loadQueue();
      setSelectedPatient(null);
      setNotes('');
      setMedicineForm({ name: '', dosage: '', duration: '' });
      setMedicines([]);
      setReportForm({ diagnosis: '', testRecommended: '', remarks: '' });
    } catch (err) {
      const message = err?.response?.data?.message || err?.response?.data?.error || 'Unable to save prescription.';
      setError(Array.isArray(message) ? message.join(', ') : String(message));
    }
  };

  const statusLabel = useMemo(() => {
    return (value) => String(value || '').replace(/_/g, ' ');
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">My Queue</h1>
        <p className="text-sm text-[#5d6775] mt-1">Review patients and mark consultations done.</p>
        {error && <p className="text-sm text-[#c24141] mt-2">{error}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-2">
          {queue.length === 0 && (
            <div className="card p-5 text-sm text-[#5d6775]">No patients in queue.</div>
          )}
          {queue.map((patient) => (
            <div
              key={patient.id}
              onClick={() => handleSelectPatient(patient)}
              className={`card p-4 cursor-pointer ${selectedPatient?.id === patient.id ? 'border-[#2d6a4f] bg-[#edf5f0]' : ''}`}
            >
              <div className="flex justify-between items-center">
                <p className="font-medium">{patient.name}</p>
                <span className="text-xs text-[#5d6775]">#{patient.token}</span>
              </div>
              <p className="text-xs text-[#5d6775] mt-1">{patient.reason}</p>
              <span className={`text-xs mt-2 inline-block ${patient.status === 'in-progress' ? 'text-[#2d6a4f]' : 'text-[#5d6775]'}`}>
                {statusLabel(patient.status)}
              </span>
            </div>
          ))}
        </div>

        <div className="md:col-span-2">
          {selectedPatient ? (
            <div className="card p-5 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-lg font-semibold">{selectedPatient.name}</h2>
                  <p className="text-sm text-[#5d6775]">{selectedPatient.age} yrs / {selectedPatient.gender} - Token #{selectedPatient.token}</p>
                </div>
                <span className="text-xs text-[#5d6775]">{statusLabel(selectedPatient.status)}</span>
              </div>

              <div>
                <p className="text-sm font-medium mb-1">Reason for visit</p>
                <p className="text-sm text-[#5d6775]">{selectedPatient.reason}</p>
              </div>

              <div>
                <p className="text-sm font-medium mb-1">Notes</p>
                <textarea
                  className="input"
                  rows={4}
                  placeholder="Write prescription or notes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="space-y-3">
                <p className="text-sm font-medium">Medicines</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <input
                    type="text"
                    className="input"
                    placeholder="Medicine name"
                    value={medicineForm.name}
                    onChange={(e) => setMedicineForm({ ...medicineForm, name: e.target.value })}
                  />
                  <input
                    type="text"
                    className="input"
                    placeholder="Dosage"
                    value={medicineForm.dosage}
                    onChange={(e) => setMedicineForm({ ...medicineForm, dosage: e.target.value })}
                  />
                  <input
                    type="text"
                    className="input"
                    placeholder="Duration"
                    value={medicineForm.duration}
                    onChange={(e) => setMedicineForm({ ...medicineForm, duration: e.target.value })}
                  />
                </div>
                <button onClick={handleAddMedicine} className="btn border border-[#d7dde5] bg-white">Add medicine</button>
                {medicines.length > 0 && (
                  <div className="border border-[#d7dde5] rounded-md overflow-hidden">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#f2f5f9] text-[#5d6775]">
                        <tr>
                          <th className="px-3 py-2">Name</th>
                          <th className="px-3 py-2">Dosage</th>
                          <th className="px-3 py-2">Duration</th>
                        </tr>
                      </thead>
                      <tbody>
                        {medicines.map((med, index) => (
                          <tr key={`${med.name}-${index}`} className="border-t border-[#e5eaf1]">
                            <td className="px-3 py-2">{med.name}</td>
                            <td className="px-3 py-2">{med.dosage}</td>
                            <td className="px-3 py-2">{med.duration}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <p className="text-sm font-medium">Report</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <input type="text" className="input" placeholder="Diagnosis" value={reportForm.diagnosis} onChange={(e) => setReportForm({ ...reportForm, diagnosis: e.target.value })} />
                  <input type="text" className="input" placeholder="Tests recommended" value={reportForm.testRecommended} onChange={(e) => setReportForm({ ...reportForm, testRecommended: e.target.value })} />
                </div>
                <textarea className="input" rows={3} placeholder="Remarks" value={reportForm.remarks} onChange={(e) => setReportForm({ ...reportForm, remarks: e.target.value })} />
              </div>

              <div>
                <button onClick={handleComplete} className="btn btn-primary">Mark complete</button>
              </div>
            </div>
          ) : (
            <div className="card p-5 text-sm text-[#5d6775]">Select a patient from the left to view details.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorQueue;
