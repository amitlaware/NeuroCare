import { useState } from 'react';
import api from '../services/api';
import { Upload, FileCheck, AlertTriangle } from 'lucide-react';

export default function ReportUpload({ onExtracted }) {
  const [file, setFile] = useState(null);
  const [consent, setConsent] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [lastReport, setLastReport] = useState(null);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return setError('Please select a PDF, JPG, JPEG, or PNG file.');
    if (!consent) return setError('Please confirm patient consent before processing.');

    setError('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('report', file);
      formData.append('consentGiven', 'true');

      const res = await api.post('/reports/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setLastReport(res.data);
      if (onExtracted) onExtracted(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Report upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <Upload className="w-5 h-5 text-indigo-600" />
        <h2 className="text-lg font-semibold text-slate-900">Upload Medical Report (PDF / Image)</h2>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleUpload} className="space-y-4">
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
        />

        <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 w-4 h-4 text-indigo-600 rounded"
          />
          <span>
            I consent to NeuroCare privately processing this medical report for experimental AI parameter extraction.
          </span>
        </label>

        <button
          type="submit"
          disabled={uploading}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition disabled:opacity-50"
        >
          {uploading ? 'Extracting Parameters...' : 'Upload & Extract'}
        </button>
      </form>

      {lastReport && (
        <div className="mt-4 p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <FileCheck className="w-4 h-4" />
            <span>Processed: {lastReport.originalName}</span>
          </div>
          {lastReport.warnings?.length > 0 && (
            <div className="flex items-start gap-2 text-xs text-amber-700 bg-amber-50 p-2 rounded border border-amber-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{lastReport.warnings.join(' ')}</span>
            </div>
          )}
          <p className="text-xs text-slate-500">
            Extracted {Object.keys(lastReport.extractedParameters || {}).length} parameter(s). Review and complete missing fields below.
          </p>
        </div>
      )}
    </div>
  );
}
