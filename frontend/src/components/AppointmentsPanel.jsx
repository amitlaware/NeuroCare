import { useEffect, useState } from 'react';
import api from '../services/api';
import { Calendar } from 'lucide-react';

export default function AppointmentsPanel() {
  const [appointments, setAppointments] = useState([]);
  const [doctorName, setDoctorName] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    api.get('/appointments/my').then((res) => setAppointments(res.data)).catch(() => {});
  }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/appointments', { doctorName, date, time, reason });
      setAppointments((prev) => [...prev, res.data]);
      setDoctorName('');
      setDate('');
      setTime('');
      setReason('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <Calendar className="w-5 h-5 text-sky-600" />
        <h2 className="text-lg font-semibold text-slate-900">Appointments</h2>
      </div>

      <form onSubmit={handleBook} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input
          type="text"
          required
          placeholder="Doctor Name"
          value={doctorName}
          onChange={(e) => setDoctorName(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
        />
        <input
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
        />
        <input
          type="time"
          required
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium rounded-lg transition"
        >
          Book
        </button>
      </form>

      {appointments.length === 0 ? (
        <p className="text-sm text-slate-500">No appointments scheduled.</p>
      ) : (
        <ul className="divide-y divide-slate-100 text-sm">
          {appointments.map((a) => (
            <li key={a._id} className="py-2 flex justify-between">
              <span className="font-medium text-slate-800">Dr. {a.doctorName}</span>
              <span className="text-slate-600">{a.date} at {a.time}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
