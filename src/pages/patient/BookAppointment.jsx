import React, { useMemo, useState } from 'react';
import { patientService } from '../../services/api';

const BookAppointment = () => {
  const [step, setStep] = useState(1);
  const [bookingData, setBookingData] = useState({ doctor: '', specialty: '', time: '' });
  const [bookingResult, setBookingResult] = useState({ token: '-', date: '-', status: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const doctors = [
    { id: 1, name: 'Dr. Raj Mehta', specialty: 'General Physician' },
    { id: 2, name: 'Dr. Priya Sharma', specialty: 'Cardiologist' },
    { id: 3, name: 'Dr. Anil Verma', specialty: 'Pediatrician' }
  ];

  const timeSlots = [
    { value: '09:00-09:15', label: '09:00 AM' },
    { value: '09:15-09:30', label: '09:15 AM' },
    { value: '09:30-09:45', label: '09:30 AM' },
    { value: '09:45-10:00', label: '09:45 AM' },
    { value: '10:00-10:15', label: '10:00 AM' },
    { value: '10:15-10:30', label: '10:15 AM' },
    { value: '10:30-10:45', label: '10:30 AM' },
    { value: '10:45-11:00', label: '10:45 AM' },
    { value: '11:00-11:15', label: '11:00 AM' },
    { value: '11:15-11:30', label: '11:15 AM' },
    { value: '11:30-11:45', label: '11:30 AM' },
    { value: '11:45-12:00', label: '11:45 AM' },
    { value: '14:00-14:15', label: '02:00 PM' },
    { value: '14:15-14:30', label: '02:15 PM' },
    { value: '14:30-14:45', label: '02:30 PM' },
    { value: '14:45-15:00', label: '02:45 PM' },
    { value: '15:00-15:15', label: '03:00 PM' },
    { value: '15:15-15:30', label: '03:15 PM' },
    { value: '15:30-15:45', label: '03:30 PM' },
    { value: '15:45-16:00', label: '03:45 PM' }
  ];

  const selectedTimeLabel = useMemo(() => {
    const match = timeSlots.find((slot) => slot.value === bookingData.time);
    return match ? match.label : bookingData.time;
  }, [bookingData.time]);

  const handleConfirm = async () => {
    if (!bookingData.time) {
      return;
    }
    try {
      setIsSubmitting(true);
      setError('');
      const appointmentDate = new Date().toISOString().split('T')[0];
      const response = await patientService.bookAppointment({ appointmentDate, timeSlot: bookingData.time });
      const body = response?.data || response;
      setBookingResult({
        token: String(body?.queueEntry?.tokenNumber || body?.tokenNumber || '-'),
        date: body?.appointmentDate || appointmentDate,
        status: String(body?.status || body?.queueEntry?.status || 'queued').replace(/_/g, '-')
      });
      setStep(3);
    } catch (err) {
      const message = err?.response?.data?.message || err?.response?.data?.error || 'Unable to book appointment.';
      setError(Array.isArray(message) ? message.join(', ') : String(message));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Book Appointment</h1>
        <p className="text-sm text-[#5d6775] mt-1">Follow simple steps to book a slot.</p>
        {error && <p className="text-sm text-[#c24141] mt-2">{error}</p>}
      </div>

      <div className="flex items-center gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className={`w-8 h-8 rounded-full border text-sm flex items-center justify-center ${step >= i ? 'bg-[#2d6a4f] text-white border-[#2d6a4f]' : 'bg-white border-[#d7dde5]'}`}>
            {i}
          </div>
        ))}
      </div>

      <div className="card p-5">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">1. Select doctor</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {doctors.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => {
                    setBookingData({ ...bookingData, doctor: doc.name, specialty: doc.specialty });
                    setStep(2);
                  }}
                  className={`text-left border rounded-md p-4 ${bookingData.doctor === doc.name ? 'border-[#2d6a4f] bg-[#edf5f0]' : 'border-[#d7dde5] bg-white'}`}
                >
                  <p className="font-medium">{doc.name}</p>
                  <p className="text-xs text-[#5d6775] mt-1">{doc.specialty}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">2. Pick a time slot</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {timeSlots.map((slot) => (
                <button
                  key={slot.value}
                  onClick={() => setBookingData({ ...bookingData, time: slot.value })}
                  className={`btn border ${bookingData.time === slot.value ? 'border-[#2d6a4f] bg-[#edf5f0]' : 'border-[#d7dde5] bg-white'}`}
                >
                  {slot.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2 pt-3 border-t border-[#e5eaf1]">
              <button onClick={() => setStep(1)} className="btn border border-[#d7dde5] bg-white">Back</button>
              <button disabled={!bookingData.time || isSubmitting} onClick={handleConfirm} className="btn btn-primary disabled:opacity-60">{isSubmitting ? 'Booking...' : 'Confirm'}</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">3. Booking confirmed</h2>
            <div className="border border-[#d7dde5] rounded-md p-4 space-y-3">
              <div>
                <p className="text-xs text-[#5d6775]">Doctor</p>
                <p className="font-medium mt-0.5">{bookingData.doctor}</p>
                <p className="text-xs text-[#5d6775] mt-0.5">{bookingData.specialty}</p>
              </div>
              <div>
                <p className="text-xs text-[#5d6775]">Time slot</p>
                <p className="font-medium mt-0.5">{selectedTimeLabel}</p>
              </div>
              <div>
                <p className="text-xs text-[#5d6775]">Date</p>
                <p className="font-medium mt-0.5">{bookingResult.date}</p>
              </div>
              <div>
                <p className="text-xs text-[#5d6775]">Token number</p>
                <p className="text-2xl font-semibold mt-0.5">#{bookingResult.token}</p>
                <p className="text-xs text-[#5d6775] mt-0.5 uppercase">{bookingResult.status}</p>
              </div>
            </div>
            <p className="text-sm text-[#5d6775]">Please arrive 10 minutes before your slot.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookAppointment;
