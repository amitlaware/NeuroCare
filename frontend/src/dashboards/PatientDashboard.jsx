import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Brain, LogOut, User, FileText, Activity, Calendar, Save } from 'lucide-react';
import ReportUpload from '../components/ReportUpload';
import VerificationForm from '../components/VerificationForm';
import AppointmentsPanel from '../components/AppointmentsPanel';
import HealthAssistant from '../components/HealthAssistant';

export default function PatientDashboard() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [formValues, setFormValues] = useState({});
  const [extractedMeta, setExtractedMeta] = useState({});
  const [predicting, setPredicting] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [reportsCount, setReportsCount] = useState(0);

  useEffect(() => {
    api
      .get('/patients/me')
      .then((res) => {
        setProfile(res.data);
        const mh = res.data.medicalHistory || {};
        setFormValues((prev) => ({
          ...prev,
          Age: res.data.age ?? '',
          Gender: res.data.gender ?? '',
          Ethnicity: res.data.ethnicity ?? '',
          EducationLevel: res.data.educationLevel ?? '',
          Smoking: mh.smoking ? 1 : 0,
          FamilyHistoryAlzheimers: mh.familyHistoryAlzheimers ? 1 : 0,
          CardiovascularDisease: mh.cardiovascularDisease ? 1 : 0,
          Diabetes: mh.diabetes ? 1 : 0,
          Depression: mh.depression ? 1 : 0,
          HeadInjury: mh.headInjury ? 1 : 0,
          Hypertension: mh.hypertension ? 1 : 0,
        }));
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));

    api.get('/assessments/my').then((res) => setAssessments(res.data)).catch(() => {});
    api.get('/reports/my').then((res) => setReportsCount(res.data.length)).catch(() => {});
  }, []);

  const handleExtracted = (report) => {
    const params = report.extractedParameters || {};
    const newValues = { ...formValues };
    const newMeta = { ...extractedMeta };
    for (const [key, info] of Object.entries(params)) {
      if (info && info.value !== undefined && info.value !== null) {
        newValues[key] = info.value;
        newMeta[key] = info;
      }
    }
    setFormValues(newValues);
    setExtractedMeta(newMeta);
  };

  const handleRunPrediction = async () => {
    setPredicting(true);
    setPredictionResult(null);
    try {
      const res = await api.post('/assessments/predict', formValues);
      setPredictionResult(res.data);
      api.get('/assessments/my').then((r) => setAssessments(r.data)).catch(() => {});
    } catch (err) {
      setMessage(err.response?.data?.message || 'Prediction failed');
    } finally {
      setPredicting(false);
    }
  };

  const handleHistoryChange = (field, value) => {
    setProfile((prev) => ({
      ...prev,
      medicalHistory: {
        ...prev.medicalHistory,
        [field]: value,
      },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await api.put('/patients/me', {
        age: profile.age ? Number(profile.age) : undefined,
        gender: profile.gender !== undefined ? Number(profile.gender) : undefined,
        ethnicity: profile.ethnicity !== undefined ? Number(profile.ethnicity) : undefined,
        educationLevel: profile.educationLevel !== undefined ? Number(profile.educationLevel) : undefined,
        phone: profile.phone,
        emergencyContact: profile.emergencyContact,
        medicalHistory: profile.medicalHistory,
      });
      setProfile(res.data);
      setMessage('Profile & medical history saved.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-600">
        Loading NeuroCare Dashboard...
      </div>
    );
  }

  const historyFlags = [
    { key: 'familyHistoryAlzheimers', label: "Family History of Alzheimer's" },
    { key: 'cardiovascularDisease', label: 'Cardiovascular Disease' },
    { key: 'diabetes', label: 'Diabetes' },
    { key: 'depression', label: 'Depression' },
    { key: 'headInjury', label: 'Head Injury' },
    { key: 'hypertension', label: 'Hypertension' },
    { key: 'smoking', label: 'Smoking' },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-7 h-7 text-indigo-600" />
          <span className="text-xl font-bold text-slate-900">NeuroCare</span>
          <span className="ml-2 px-2.5 py-0.5 text-xs font-medium bg-indigo-50 text-indigo-700 rounded-full capitalize">
            {user?.role}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-600">{user?.name}</span>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-red-600 transition"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Assessments</p>
              <p className="text-xl font-semibold text-slate-900">{assessments.length} Completed</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Medical Reports</p>
              <p className="text-xl font-semibold text-slate-900">{reportsCount} Uploaded</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="p-3 bg-sky-50 text-sky-600 rounded-lg">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Appointments</p>
              <p className="text-xl font-semibold text-slate-900">None Scheduled</p>
            </div>
          </div>
        </div>

        {/* Patient Profile & Medical History Form */}
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-semibold text-slate-900">Patient Profile &amp; Medical History</h2>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>

          {message && (
            <div className="p-3 rounded-lg bg-indigo-50 text-indigo-700 text-sm border border-indigo-200">
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Age (Years)</label>
              <input
                type="number"
                min="0"
                max="120"
                value={profile?.age ?? ''}
                onChange={(e) => setProfile({ ...profile, age: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                placeholder="e.g. 72"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
              <select
                value={profile?.gender ?? ''}
                onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="">Select...</option>
                <option value="0">Male (0)</option>
                <option value="1">Female (1)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Education Level</label>
              <select
                value={profile?.educationLevel ?? ''}
                onChange={(e) => setProfile({ ...profile, educationLevel: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="">Select...</option>
                <option value="0">None (0)</option>
                <option value="1">High School (1)</option>
                <option value="2">Bachelor&apos;s (2)</option>
                <option value="3">Higher (3)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
              <input
                type="text"
                value={profile?.phone ?? ''}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                placeholder="+91 ..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Emergency Contact</label>
              <input
                type="text"
                value={profile?.emergencyContact ?? ''}
                onChange={(e) => setProfile({ ...profile, emergencyContact: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                placeholder="Name / Phone"
              />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-800 mb-3">Medical History</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {historyFlags.map((item) => (
                <label
                  key={item.key}
                  className="flex items-center gap-2.5 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(profile?.medicalHistory?.[item.key])}
                    onChange={(e) => handleHistoryChange(item.key, e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span className="text-sm text-slate-700">{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        </form>

        {/* Report Upload & Parameter Verification */}
        <ReportUpload onExtracted={handleExtracted} />

        <VerificationForm
          values={formValues}
          extractedMeta={extractedMeta}
          onChange={(name, val) => setFormValues((prev) => ({ ...prev, [name]: val }))}
          onRunPrediction={handleRunPrediction}
          predicting={predicting}
        />

        {predictionResult && (
          <div className="bg-white rounded-xl border-2 border-indigo-200 p-6 space-y-2">
            <h3 className="text-lg font-bold text-slate-900">
              Screening Result: {predictionResult.label}
            </h3>
            <p className="text-sm text-slate-700">
              Probability: <strong>{(predictionResult.probability * 100).toFixed(1)}%</strong> (Threshold:{' '}
              {(predictionResult.threshold * 100).toFixed(1)}%) · Model: {predictionResult.model_name}
            </p>
            <p className="text-xs text-amber-700 bg-amber-50 p-2.5 rounded border border-amber-200">
              {predictionResult.disclaimer}
            </p>
          </div>
        )}

        {/* Assessment History */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Assessment History</h2>
          {assessments.length === 0 ? (
            <p className="text-sm text-slate-500">No assessments completed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase border-b border-slate-200">
                  <tr>
                    <th className="py-2 pr-4">Date</th>
                    <th className="py-2 pr-4">Result</th>
                    <th className="py-2 pr-4">Probability</th>
                    <th className="py-2">Model</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assessments.map((a) => (
                    <tr key={a._id}>
                      <td className="py-2.5 pr-4 text-slate-600">
                        {new Date(a.createdAt).toLocaleString()}
                      </td>
                      <td className="py-2.5 pr-4 font-medium text-slate-900">{a.label}</td>
                      <td className="py-2.5 pr-4 text-slate-700">
                        {(a.probability * 100).toFixed(1)}%
                      </td>
                      <td className="py-2.5 text-slate-500">{a.modelName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <AppointmentsPanel />
        <HealthAssistant />
      </main>
    </div>
  );
}
