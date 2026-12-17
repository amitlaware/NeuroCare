import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Brain, LogOut, Users, FileText, Activity } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function DoctorDashboard() {
  const { user, logout } = useAuth();
  const [patients, setPatients] = useState([]);
  const [selected, setSelected] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/patients')
      .then((res) => {
        setPatients(res.data);
        if (res.data.length > 0) selectPatient(res.data[0]);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const selectPatient = async (patient) => {
    setSelected(patient);
    const uid = patient.user?._id;
    if (!uid) return;
    try {
      const [aRes, rRes] = await Promise.all([
        api.get(`/assessments/patient/${uid}`),
        api.get(`/reports/patient/${uid}`),
      ]);
      setAssessments(aRes.data);
      setReports(rRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const chartData = [...assessments]
    .reverse()
    .map((a) => ({
      date: new Date(a.createdAt).toLocaleDateString(),
      probability: Number((a.probability * 100).toFixed(1)),
    }));

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-7 h-7 text-indigo-600" />
          <span className="text-xl font-bold text-slate-900">NeuroCare</span>
          <span className="ml-2 px-2.5 py-0.5 text-xs font-medium bg-emerald-50 text-emerald-700 rounded-full capitalize">
            Doctor Portal
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-600">Dr. {user?.name}</span>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-red-600 transition"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient List */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Users className="w-5 h-5 text-indigo-600" />
            <h2 className="font-semibold text-slate-900">Patients ({patients.length})</h2>
          </div>
          {loading ? (
            <p className="text-sm text-slate-500">Loading patients...</p>
          ) : patients.length === 0 ? (
            <p className="text-sm text-slate-500">No patients registered yet.</p>
          ) : (
            <div className="space-y-2">
              {patients.map((p) => (
                <button
                  key={p._id}
                  onClick={() => selectPatient(p)}
                  className={`w-full text-left p-3 rounded-lg border transition ${
                    selected?._id === p._id
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <p className="font-medium text-sm text-slate-900">{p.user?.name || 'Unnamed'}</p>
                  <p className="text-xs text-slate-500">
                    {p.user?.email} · Age: {p.age ?? 'N/A'}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Selected Patient Details */}
        <div className="lg:col-span-2 space-y-6">
          {!selected ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
              Select a patient to view their profile, reports, and assessment trends.
            </div>
          ) : (
            <>
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-2">
                <h2 className="text-lg font-semibold text-slate-900">{selected.user?.name}</h2>
                <p className="text-sm text-slate-600">
                  Age: {selected.age ?? 'N/A'} · Phone: {selected.phone || 'N/A'} · Emergency:{' '}
                  {selected.emergencyContact || 'N/A'}
                </p>
              </div>

              {/* Trend Chart */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-semibold text-slate-900">Screening Probability Trend (%)</h3>
                </div>
                {chartData.length === 0 ? (
                  <p className="text-sm text-slate-500">No assessments recorded yet.</p>
                ) : (
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Line type="monotone" dataKey="probability" stroke="#4f46e5" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Uploaded Reports */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-semibold text-slate-900">Uploaded Reports ({reports.length})</h3>
                </div>
                {reports.length === 0 ? (
                  <p className="text-sm text-slate-500">No reports uploaded.</p>
                ) : (
                  <ul className="divide-y divide-slate-100 text-sm">
                    {reports.map((r) => (
                      <li key={r._id} className="py-2 flex justify-between">
                        <span className="font-medium text-slate-800">{r.originalName}</span>
                        <span className="text-slate-500">
                          {new Date(r.createdAt).toLocaleDateString()} ·{' '}
                          {Object.keys(r.extractedParameters || {}).length} params
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
