import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/api';

const ClinicSettings = () => {
  const [settings, setSettings] = useState({
    name: 'LifeCare Wellness Center',
    code: 'LCW-01',
    email: 'contact@lifecare.com',
    phone: '+1 (555) 000-1234',
    address: '123 Health Ave, Medical District, NY',
    timezone: 'UTC -5 (Eastern Time)',
    publicBooking: true
  });
  const [error, setError] = useState('');

  useEffect(() => {
    const timerId = setTimeout(async () => {
      try {
        setError('');
        const response = await adminService.getClinic();
        const clinic = response?.data?.clinic || response?.data?.data?.clinic || response?.data?.data || response?.data || {};
        setSettings((prev) => ({
          ...prev,
          name: clinic?.name || prev.name,
          code: clinic?.code || prev.code,
          email: clinic?.email || prev.email,
          phone: clinic?.phone || prev.phone,
          address: clinic?.address || prev.address,
          timezone: clinic?.timezone || prev.timezone
        }));
      } catch (err) {
        const message = err?.response?.data?.message || err?.response?.data?.error || 'Unable to load clinic info.';
        setError(Array.isArray(message) ? message.join(', ') : String(message));
      }
    }, 0);
    return () => clearTimeout(timerId);
  }, []);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Clinic Settings</h1>
        <p className="text-sm text-[#5d6775] mt-1">Manage basic clinic details.</p>
        {error && <p className="text-sm text-[#c24141] mt-2">{error}</p>}
      </div>

      <div className="card p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-sm block mb-1">Clinic name</label>
            <input type="text" className="input" value={settings.name} onChange={(e) => setSettings({ ...settings, name: e.target.value })} />
          </div>
          <div>
            <label className="text-sm block mb-1">Clinic code</label>
            <input type="text" className="input" value={settings.code} readOnly />
          </div>
          <div>
            <label className="text-sm block mb-1">Email</label>
            <input type="email" className="input" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
          </div>
          <div>
            <label className="text-sm block mb-1">Phone</label>
            <input type="text" className="input" value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} />
          </div>
        </div>

        <div className="mt-3">
          <label className="text-sm block mb-1">Address</label>
          <textarea className="input h-24" value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} />
        </div>

        <div className="mt-4">
          <label className="text-sm block mb-1">Timezone</label>
          <input type="text" className="input" value={settings.timezone} onChange={(e) => setSettings({ ...settings, timezone: e.target.value })} />
        </div>

        <div className="mt-5 pt-4 border-t border-[#e5eaf1] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <button onClick={() => setSettings({ ...settings, publicBooking: !settings.publicBooking })} className="btn border border-[#d7dde5] bg-white">
            Public booking: {settings.publicBooking ? 'On' : 'Off'}
          </button>
          <button className="btn btn-primary">Save changes</button>
        </div>
      </div>
    </div>
  );
};

export default ClinicSettings;
