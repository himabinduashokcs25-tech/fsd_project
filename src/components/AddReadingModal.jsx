import React, { useState } from 'react';
import { 
  X, 
  Zap, 
  CheckCircle2, 
  AlertTriangle, 
  Loader2,
  Sparkles
} from 'lucide-react';
import { createReading } from '../services/api';

export default function AddReadingModal({ isOpen, onClose, onReadingSuccess, onAddReadingFallback }) {
  const [formData, setFormData] = useState({
    room: 'Advanced Computing Lab 302',
    department: 'Computer Science',
    kwh: '',
    voltage: '230.0',
    powerFactor: '0.95',
    occupancy: 'Vacant',
    isOffHours: false,
    notes: ''
  });

  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const roomOptions = [
    { name: 'Advanced Computing Lab 302', dept: 'Computer Science' },
    { name: 'Central Library - Reading Hall East', dept: 'Central Facilities' },
    { name: 'Mechanical CAD/CAM Studio', dept: 'Mechanical Engg' },
    { name: 'Auditorium Magna', dept: 'Administration' },
    { name: 'Biotechnology Wet Lab & Incubator Hub', dept: 'Biotechnology' },
    { name: 'Faculty Lounge & Conference Room B', dept: 'Administration' },
    { name: 'Electrical Machines Lab 1', dept: 'Electrical & Electronics' },
    { name: 'Robotics & Automation Lab', dept: 'Computer Science' },
    { name: 'Physics Instrumentation Room', dept: 'Basic Sciences' }
  ];

  const handleRoomChange = (e) => {
    const selected = roomOptions.find(r => r.name === e.target.value);
    setFormData({
      ...formData,
      room: e.target.value,
      department: selected ? selected.dept : formData.department
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setValidationErrors([]);

    // Client-side quick check
    const kwhNum = parseFloat(formData.kwh);
    if (!formData.kwh || isNaN(kwhNum) || kwhNum <= 0) {
      setError('Please provide a valid energy reading greater than 0 kWh.');
      return;
    }

    const payload = {
      room: formData.room.trim(),
      department: formData.department.trim(),
      kwh: kwhNum,
      voltage: parseFloat(formData.voltage) || 230.0,
      powerFactor: parseFloat(formData.powerFactor) || 0.95,
      occupancy: formData.occupancy,
      recordedBy: 'Manual Sub-Meter Entry (Dashboard)',
      notes: formData.notes ? formData.notes.trim() : ''
    };

    setIsSubmitting(true);

    try {
      // Submit POST request to /api/readings
      const response = await createReading(payload);

      if (response && response.success) {
        if (onReadingSuccess) {
          onReadingSuccess(response);
        }
        onClose();
      } else {
        setError(response?.message || 'Failed to save reading to server.');
      }
    } catch (err) {
      console.error('Error submitting energy reading:', err);

      if (err.errors && Array.isArray(err.errors) && err.errors.length > 0) {
        setValidationErrors(err.errors);
        setError(err.message || 'Validation failed for new energy reading.');
      } else if (err.isConnectionError) {
        setError(`${err.message} You can also choose to save locally in demo mode.`);
      } else {
        setError(err.message || 'Unexpected server error while saving energy reading.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isPotentialWaste = formData.occupancy === 'Vacant' && parseFloat(formData.kwh) > 3.5;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in">
      <div 
        className="relative w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl p-6 sm:p-7 overflow-hidden text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-emerald-500/20">
              <Zap className="w-5 h-5 fill-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                Log Sub-Meter Energy Reading
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  POST /api/readings
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Record new telemetry to evaluate real-time waste anomalies
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 mt-5">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs space-y-1.5 animate-in fade-in">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
              {validationErrors.length > 0 && (
                <ul className="list-disc pl-6 space-y-0.5 text-rose-200/90 text-[11px]">
                  {validationErrors.map((errMsg, idx) => (
                    <li key={idx}>{errMsg}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Room Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Target Facility / Room
            </label>
            <div className="relative">
              <select
                value={formData.room}
                onChange={handleRoomChange}
                disabled={isSubmitting}
                className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer disabled:opacity-60"
              >
                {roomOptions.map((opt, i) => (
                  <option key={i} value={opt.name}>
                    {opt.name} ({opt.dept})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Department (read-only/auto) & Occupancy */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Department
              </label>
              <input
                type="text"
                readOnly
                value={formData.department}
                className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-slate-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Occupancy Sensor State
              </label>
              <select
                value={formData.occupancy}
                onChange={(e) => setFormData({ ...formData, occupancy: e.target.value })}
                disabled={isSubmitting}
                className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-emerald-500 disabled:opacity-60"
              >
                <option value="Vacant">Vacant (Zero Occupants)</option>
                <option value="Occupied (Low)">Occupied (1 - 5 Persons)</option>
                <option value="Occupied (Full)">Occupied (Class / Lab in session)</option>
              </select>
            </div>
          </div>

          {/* Energy Reading & Voltage & Power Factor */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Energy Reading (kWh) *
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g. 5.40"
                  value={formData.kwh}
                  onChange={(e) => {
                    setError('');
                    setValidationErrors([]);
                    setFormData({ ...formData, kwh: e.target.value });
                  }}
                  disabled={isSubmitting}
                  className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono disabled:opacity-60"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Voltage (V)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.voltage}
                onChange={(e) => setFormData({ ...formData, voltage: e.target.value })}
                disabled={isSubmitting}
                className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-slate-300 font-mono focus:outline-none focus:border-emerald-500 disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Power Factor (cos φ)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.powerFactor}
                onChange={(e) => setFormData({ ...formData, powerFactor: e.target.value })}
                disabled={isSubmitting}
                className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-slate-300 font-mono focus:outline-none focus:border-emerald-500 disabled:opacity-60"
              />
            </div>
          </div>

          {/* Off hours checkbox */}
          <div className="flex items-center space-x-2 pt-1">
            <input
              type="checkbox"
              id="offHoursCheck"
              checked={formData.isOffHours}
              onChange={(e) => setFormData({ ...formData, isOffHours: e.target.checked })}
              disabled={isSubmitting}
              className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-emerald-500 focus:ring-0 cursor-pointer disabled:opacity-60"
            />
            <label htmlFor="offHoursCheck" className="text-xs text-slate-300 cursor-pointer">
              Mark as Night / Weekend Off-Hours Reading (stricter baseline tolerance)
            </label>
          </div>

          {/* Anomaly Preview Warning */}
          {isPotentialWaste && (
            <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-bold">Automated Waste Warning Triggered</p>
                <p className="text-[11px] text-amber-200/90 mt-0.5">
                  Load &gt; 3.5 kWh recorded while facility is Vacant. Submitting will flag an active anomaly alert on the backend server.
                </p>
              </div>
            </div>
          )}

          {/* Optional Observation Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Inspector Notes / Running Appliances (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. AC set to 20°C, 12 monitor lights active"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              disabled={isSubmitting}
              className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-60"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 text-slate-950 animate-spin" />
                  <span>Saving to Backend...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-slate-950 stroke-[2.5]" />
                  <span>Save & Analyze</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
