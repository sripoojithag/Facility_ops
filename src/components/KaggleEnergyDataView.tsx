import React, { useState } from 'react';
import { Database, Download, Upload } from 'lucide-react';
import type { EnergyModuleSnapshot } from '../shared/types.ts';

interface KaggleEnergyDataViewProps {
  snapshot: EnergyModuleSnapshot;
  onImportCsv: (
    fileName: string,
    csvText: string,
  ) => Promise<{ rows_imported: number; detected_columns: string[] }>;
}

const SAMPLE_ASHRAE_CSV = `building_id,meter,timestamp,meter_reading,air_temperature,water_usage
104,0,2026-11-16 00:00:00,312.4,16.8,560
104,0,2026-11-16 02:00:00,298.1,15.9,535
104,0,2026-11-16 04:00:00,305.0,15.6,548
104,0,2026-11-16 06:00:00,415.7,17.2,748
104,0,2026-11-16 08:00:00,584.2,19.1,1050
104,0,2026-11-16 10:00:00,665.8,21.4,1198
104,0,2026-11-16 12:00:00,728.3,24.1,1310
104,0,2026-11-16 14:00:00,765.0,26.3,1375
104,0,2026-11-16 16:00:00,742.1,25.4,1335
104,0,2026-11-16 18:00:00,612.9,22.8,1102
104,0,2026-11-16 20:00:00,590.4,20.1,1062
104,0,2026-11-16 22:00:00,820.5,18.9,1476`;

export function KaggleEnergyDataView({ snapshot, onImportCsv }: KaggleEnergyDataViewProps) {
  const [activeTable, setActiveTable] = useState<'FACILITIES' | 'ENERGY_USAGE'>('ENERGY_USAGE');
  const [importing, setImporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const text = await file.text();
      const res = await onImportCsv(file.name, text);
      setStatusMsg(
        `Python ingested ${res.rows_imported} rows from ${file.name} (columns: ${res.detected_columns.join(', ')}).`,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to ingest Kaggle CSV.');
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  const handleLoadSample = async () => {
    setImporting(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await onImportCsv('ashrae_bldg_104_sample.csv', SAMPLE_ASHRAE_CSV);
      setStatusMsg(
        `Loaded ${res.rows_imported} sample ASHRAE rows via Python csv.DictReader into SQLite.`,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sample ingestion failed.');
    } finally {
      setImporting(false);
    }
  };

  const rows =
    activeTable === 'FACILITIES'
      ? (snapshot.facilities as unknown as Array<Record<string, unknown>>)
      : (snapshot.energy_series as unknown as Array<Record<string, unknown>>);

  const columns = rows[0] ? Object.keys(rows[0]).slice(0, 8) : [];

  return (
    <div className="space-y-6">
      <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Kaggle ASHRAE Energy Dataset & CSV Ingestion
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Parsed directly in Python (`csv` + `sqlite3`) with zero external API dependencies
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={importing}
              onClick={handleLoadSample}
              className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
            >
              Test ASHRAE Sample CSV
            </button>
            <a
              href={`/api/energy/export-csv?facilityId=${encodeURIComponent(snapshot.facility.facility_id)}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export SQLite CSV
            </a>
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-sky-600 hover:bg-sky-700 text-white cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" />
              {importing ? 'Importing...' : 'Upload Kaggle CSV'}
              <input type="file" accept=".csv,text/csv" onChange={handleUpload} className="hidden" />
            </label>
          </div>
        </div>

        {statusMsg && (
          <div className="p-3 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-xs text-emerald-800 dark:text-emerald-300">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="p-3 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {snapshot.kaggle_sources.map((src) => (
            <div
              key={src.source_id}
              className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono">{src.kaggle_slug}</span>
                <span className="font-mono tabular-nums">{src.rows_loaded.toLocaleString()} rows</span>
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {src.name}
              </div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                Columns: {src.columns_summary}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Database className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              SQLite Module 1 Schema Tables
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live records persisted in Python SQLite (`FACILITIES` and `ENERGY_USAGE`)
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
            {(['ENERGY_USAGE', 'FACILITIES'] as const).map((tbl) => (
              <button
                key={tbl}
                type="button"
                onClick={() => setActiveTable(tbl)}
                className={`px-3 py-1.5 rounded-md font-mono font-medium transition-colors cursor-pointer ${
                  activeTable === tbl
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {tbl}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-mono">
                {columns.map((col) => (
                  <th key={col} className="py-2 px-3 font-medium whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono tabular-nums">
              {rows.slice(0, 12).map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  {columns.map((col) => (
                    <td
                      key={col}
                      className="py-2 px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap max-w-[200px] truncate"
                    >
                      {String(row[col] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
