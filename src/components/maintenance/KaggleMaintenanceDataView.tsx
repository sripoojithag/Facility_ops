import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  CheckCircle2,
  Database,
  ExternalLink,
  FileSpreadsheet,
  Info,
  Layers,
  UploadCloud,
} from 'lucide-react';
import type { MaintenanceModuleSnapshot } from '../../shared/types.ts';

interface Props {
  snapshot: MaintenanceModuleSnapshot;
  onImportCsv: (fileName: string, csvText: string) => Promise<{
    rows_imported: number;
    detected_columns: string[];
  }>;
}

export function KaggleMaintenanceDataView({ snapshot, onImportCsv }: Props) {
  const { kaggle_sources, facility } = snapshot;
  const [sampleRows, setSampleRows] = useState<any[]>([]);
  const [loadingSample, setLoadingSample] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    setLoadingSample(true);
    fetch('/api/kaggle/ai4i-sample')
      .then((res) => res.json())
      .then((data) => setSampleRows(data.sample_rows || []))
      .catch(() => {})
      .finally(() => setLoadingSample(false));
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadSuccess(null);
    setUploadError(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      try {
        const res = await onImportCsv(file.name, text);
        setUploadSuccess(
          `Successfully ingested ${res.rows_imported} rows from ${file.name}. Machine failure features mapped to fleet telemetry.`
        );
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'CSV ingestion failed.');
      } finally {
        setUploading(false);
      }
    };
    reader.onerror = () => {
      setUploadError('Failed to read file.');
      setUploading(false);
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200 uppercase tracking-wider">
                Kaggle Dataset
              </span>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                AI4I 2020 Predictive Maintenance Dataset
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Industry-standard benchmark dataset reflecting real predictive maintenance telemetry from 10,000 industrial assets.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="https://www.kaggle.com/datasets/stephanmatzka/predictive-maintenance-dataset-ai4i-2020"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View on Kaggle
            </a>
            <a
              href={`/api/maintenance/export-csv?facilityId=${encodeURIComponent(facility.facility_id)}`}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition shadow-xs"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
              Export Fleet CSV
            </a>
          </div>
        </div>

        {/* Failure Modes Explainer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 pt-2">
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs space-y-0.5">
            <span className="font-bold text-indigo-600 dark:text-indigo-400">HDF (Heat Dissipation)</span>
            <p className="text-[11px] text-slate-500">Air-Process temp difference &lt; 8.6K and RPM &lt; 1380.</p>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs space-y-0.5">
            <span className="font-bold text-amber-600 dark:text-amber-400">PWF (Power Failure)</span>
            <p className="text-[11px] text-slate-500">Rotational speed × Torque &lt; 3500W or &gt; 9000W.</p>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs space-y-0.5">
            <span className="font-bold text-rose-600 dark:text-rose-400">OSF (Overstrain)</span>
            <p className="text-[11px] text-slate-500">Tool wear × Torque exceeds heavy mechanical limit.</p>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs space-y-0.5">
            <span className="font-bold text-sky-600 dark:text-sky-400">TWF (Tool Wear)</span>
            <p className="text-[11px] text-slate-500">Cumulative friction wear exceeds 200–240 minutes.</p>
          </div>
        </div>
      </div>

      {/* CSV Ingestion Dropzone */}
      <div className="p-5 rounded-xl border border-dashed border-indigo-300 dark:border-indigo-800 bg-indigo-50/20 dark:bg-indigo-950/10 space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center justify-center sm:justify-start gap-2">
              <UploadCloud className="w-4 h-4 text-indigo-500" />
              Import Custom Kaggle Dataset (.csv)
            </h3>
            <p className="text-[11px] text-slate-500">
              Upload AI4I predictive maintenance CSVs or ASHRAE energy data. The backend agent automatically parses sensor features into SQLite.
            </p>
          </div>

          <label className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium cursor-pointer transition shadow-xs">
            <FileSpreadsheet className="w-3.5 h-3.5" />
            {uploading ? 'Processing CSV...' : 'Select Kaggle CSV'}
            <input
              type="file"
              accept=".csv"
              disabled={uploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {uploadSuccess && (
          <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            {uploadSuccess}
          </div>
        )}

        {uploadError && (
          <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
            {uploadError}
          </div>
        )}
      </div>

      {/* Sample Benchmark Data Table */}
      <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-indigo-500" />
            AI4I Benchmark Telemetry Samples
          </h3>
          <span className="text-[11px] text-slate-400 font-mono">
            {sampleRows.length} Sample Instances Loaded
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-medium">
                <th className="pb-2 px-2">UDI</th>
                <th className="pb-2 px-2">Product ID</th>
                <th className="pb-2 px-2">Type</th>
                <th className="pb-2 px-2">Air Temp [K]</th>
                <th className="pb-2 px-2">Process Temp [K]</th>
                <th className="pb-2 px-2">Speed [rpm]</th>
                <th className="pb-2 px-2">Torque [Nm]</th>
                <th className="pb-2 px-2">Tool Wear [min]</th>
                <th className="pb-2 px-2">Failure Flag</th>
                <th className="pb-2 px-2">Modes Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {sampleRows.map((row) => (
                <tr key={row.UDI} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="py-2 px-2">{row.UDI}</td>
                  <td className="py-2 px-2 font-semibold text-slate-800 dark:text-slate-200">
                    {row.Product_ID}
                  </td>
                  <td className="py-2 px-2">{row.Type}</td>
                  <td className="py-2 px-2">{row.Air_Temp_K}</td>
                  <td className="py-2 px-2">{row.Process_Temp_K}</td>
                  <td className="py-2 px-2">{row.Rotational_Speed_rpm}</td>
                  <td className="py-2 px-2">{row.Torque_Nm}</td>
                  <td className="py-2 px-2">{row.Tool_Wear_min}</td>
                  <td className="py-2 px-2">
                    {row.Machine_Failure === 1 ? (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                        FAIL (1)
                      </span>
                    ) : (
                      <span className="text-emerald-600 dark:text-emerald-400">0</span>
                    )}
                  </td>
                  <td className="py-2 px-2 text-[10px] text-slate-500">
                    {[
                      row.TWF === 1 && 'TWF',
                      row.HDF === 1 && 'HDF',
                      row.PWF === 1 && 'PWF',
                      row.OSF === 1 && 'OSF',
                      row.RNF === 1 && 'RNF',
                    ]
                      .filter(Boolean)
                      .join(', ') || 'Nominal'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
