import { FEATURE_SCHEMA } from '../utils/featureSchema';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function VerificationForm({
  values,
  extractedMeta,
  onChange,
  onRunPrediction,
  predicting,
}) {
  const missingFields = FEATURE_SCHEMA.filter(
    (f) => values[f.name] === '' || values[f.name] === undefined || values[f.name] === null
  );

  const allComplete = missingFields.length === 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Parameter Verification &amp; Missing Inputs
          </h2>
          <p className="text-sm text-slate-500">
            Verify extracted values and complete all {FEATURE_SCHEMA.length} required parameters before screening.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium">
          {allComplete ? (
            <span className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              <CheckCircle2 className="w-4 h-4" /> All {FEATURE_SCHEMA.length} Ready
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-amber-700 bg-amber-50 px-3 py-1 rounded-full">
              <AlertCircle className="w-4 h-4" /> {missingFields.length} Missing
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FEATURE_SCHEMA.map((field) => {
          const val = values[field.name] ?? '';
          const isMissing = val === '' || val === undefined || val === null;
          const meta = extractedMeta?.[field.name];

          return (
            <div
              key={field.name}
              className={`p-3 rounded-lg border ${
                isMissing ? 'border-amber-300 bg-amber-50/40' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">
                  {field.label} {field.unit ? `(${field.unit})` : ''}
                </label>
                {meta && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700">
                    Extracted · p.{meta.page}
                  </span>
                )}
              </div>

              {field.type === 'select' && (
                <select
                  value={val}
                  onChange={(e) => onChange(field.name, e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded bg-white"
                >
                  <option value="">Select...</option>
                  {field.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              )}

              {field.type === 'binary' && (
                <select
                  value={val}
                  onChange={(e) => onChange(field.name, e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded bg-white"
                >
                  <option value="">Select...</option>
                  <option value={0}>No (0)</option>
                  <option value={1}>Yes (1)</option>
                </select>
              )}

              {field.type === 'number' && (
                <input
                  type="number"
                  min={field.min}
                  max={field.max}
                  step={field.step || 1}
                  value={val}
                  onChange={(e) => onChange(field.name, e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded"
                  placeholder={`${field.min}–${field.max}`}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="button"
          disabled={!allComplete || predicting}
          onClick={onRunPrediction}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition disabled:opacity-50"
        >
          {predicting ? 'Running Screening Model...' : 'Run ML Screening Assessment'}
        </button>
      </div>
    </div>
  );
}
