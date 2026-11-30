import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2, ClipboardPenLine, Loader2, LockKeyhole, LogOut, Plus,
  ShieldCheck, TriangleAlert, Zap
} from 'lucide-react';
import {
  addWorkerRoom, deleteWorkerRoom, getWorkerRooms,
  submitWorkerReading, workerLogin
} from './services/workerApi';

const fallbackRooms = [
  ['Classroom 205', 'Computer Science'],
  ['Classroom 206', 'Information Technology'],
  ['Classroom 207', 'Electronics'],
  ['Classroom 208', 'Mathematics'],
  ['Lab 1', 'Electrical Engineering'],
  ['Lab 2', 'Electronics and Communication'],
  ['Lab 3', 'Mechanical Engineering'],
  ['Lab 4', 'Civil Engineering'],
];

const blankForm = {
  room: fallbackRooms[0][0], department: fallbackRooms[0][1],
  kwh: '', voltage: '230', powerFactor: '0.95', occupancy: 'Vacant', notes: ''
};

export default function WorkerStation() {
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem('powershare-worker-session') || 'null'));
  const [roomOptions, setRoomOptions] = useState(() => fallbackRooms.map(([name, department], index) => ({ id: `R-10${index + 1}`, name, department })));
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [form, setForm] = useState(blankForm);
  const [newRoom, setNewRoom] = useState({ name: '', department: '', building: '', meterId: '' });
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const wasteRisk = useMemo(() => form.occupancy === 'Vacant' && Number(form.kwh) > 3.5, [form]);

  useEffect(() => {
    if (!session) return;
    getWorkerRooms()
      .then((result) => setRoomOptions(result.data || []))
      .catch(() => setMessage({ type: 'error', text: 'Unable to load rooms from the backend.' }));
  }, [session]);

  async function login(event) {
    event.preventDefault(); setBusy(true); setMessage(null);
    try {
      const result = await workerLogin(credentials);
      localStorage.setItem('powershare-worker-session', JSON.stringify(result));
      setSession(result);
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
    finally { setBusy(false); }
  }

  async function submit(event) {
    event.preventDefault(); setBusy(true); setMessage(null);
    try {
      const result = await submitWorkerReading(session.token, {
        ...form, kwh: Number(form.kwh), voltage: Number(form.voltage),
        powerFactor: Number(form.powerFactor), recordedBy: `Worker Station (${session.username})`
      });
      const telegramStatus = result.telegramNotification
        ? result.telegramNotification.sent
          ? ' Telegram notification sent to the technician.'
          : ` Telegram notification not sent: ${result.telegramNotification.reason}`
        : '';
      setMessage({ type: result.wasteAnomalyDetected ? 'warning' : 'success', text: `${result.message}${telegramStatus}` });
      setForm({ ...blankForm, room: form.room, department: form.department });
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
    finally { setBusy(false); }
  }

  async function addRoom(event) {
    event.preventDefault(); setBusy(true); setMessage(null);
    try {
      const result = await addWorkerRoom(session.token, newRoom);
      const createdRoom = result.data;
      setRoomOptions((current) => [...current, createdRoom]);
      setForm({ ...form, room: createdRoom.name, department: createdRoom.department });
      setNewRoom({ name: '', department: '', building: '', meterId: '' });
      setShowAddRoom(false);
      setMessage({ type: 'success', text: result.message });
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
    finally { setBusy(false); }
  }

  async function deleteSelectedRoom() {
    const selectedRoom = roomOptions.find((room) => room.name === form.room);
    if (!selectedRoom || !window.confirm(`Delete ${selectedRoom.name} from the worker station?`)) return;
    setBusy(true); setMessage(null);
    try {
      await deleteWorkerRoom(session.token, selectedRoom.id);
      const remaining = roomOptions.filter((room) => room.id !== selectedRoom.id);
      const next = remaining[0];
      setRoomOptions(remaining);
      setForm({ ...blankForm, room: next?.name || '', department: next?.department || '' });
      setMessage({ type: 'success', text: `${selectedRoom.name} was deleted successfully.` });
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
    finally { setBusy(false); }
  }

  function logout() {
    localStorage.removeItem('powershare-worker-session');
    setSession(null);
  }

  if (!session) return (
    <div className="worker-theme flex min-h-screen items-center justify-center bg-slate-950 p-4 text-slate-100">
      <div className="worker-login-card w-full max-w-md rounded-3xl border border-emerald-500/20 bg-slate-900 p-8 shadow-2xl">
        <div className="mb-8 flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-orange-400 via-pink-400 to-indigo-500 text-white"><Zap className="h-6 w-6 fill-current" /></div><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-500">PowerShare</p><h1 className="text-xl font-extrabold">Worker Station</h1></div></div>
        <h2 className="text-2xl font-bold">Secure data entry</h2><p className="mt-2 text-sm text-slate-400">Sign in to record sub-meter readings for the campus dashboard.</p>
        <form onSubmit={login} className="mt-7 space-y-4"><label className="block text-sm text-slate-300">Worker ID<input required className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3" value={credentials.username} onChange={(e) => setCredentials({ ...credentials, username: e.target.value })} /></label><label className="block text-sm text-slate-300">Password<input required type="password" className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3" value={credentials.password} onChange={(e) => setCredentials({ ...credentials, password: e.target.value })} /></label>{message && <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{message.text}</p>}<button disabled={busy} className="w-full rounded-xl bg-gradient-to-r from-orange-400 via-pink-400 to-indigo-500 px-4 py-3 font-bold text-white">{busy ? 'Signing in…' : 'Sign in to station'}</button></form>
        <p className="mt-6 flex items-center gap-2 text-xs text-slate-500"><LockKeyhole className="h-3.5 w-3.5" /> Credentials are controlled by FastAPI.</p>
      </div>
    </div>
  );

  const selectedRoom = roomOptions.find((room) => room.name === form.room);
  return <div className="worker-theme min-h-screen bg-slate-950 text-slate-100"><header className="worker-header border-b border-slate-800 bg-slate-900/80 px-4 py-4 sm:px-8"><div className="mx-auto flex max-w-6xl items-center justify-between"><div className="flex items-center gap-3"><ClipboardPenLine className="h-6 w-6 text-orange-500" /><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-500">PowerShare</p><h1 className="font-bold">Worker Station</h1></div></div><button onClick={logout} className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm"><LogOut className="h-4 w-4" /> Log out</button></div></header><main className="mx-auto grid max-w-6xl gap-6 p-4 sm:p-8 lg:grid-cols-[1fr_320px]"><section className="worker-form-card rounded-3xl border border-slate-800 bg-slate-900/70 p-5 sm:p-8"><div className="mb-8"><p className="text-sm font-semibold text-orange-500">Live meter intake</p><h2 className="mt-1 text-2xl font-extrabold">Enter an energy reading</h2><p className="mt-2 text-sm text-slate-400">Submissions go through FastAPI and immediately become available on the main dashboard.</p></div>
    <div className="mb-5 flex justify-end"><button type="button" onClick={() => setShowAddRoom((open) => !open)} className="flex items-center gap-2 rounded-xl border border-indigo-400/40 px-4 py-2 text-sm font-bold text-indigo-300"><Plus className="h-4 w-4" /> Add room</button></div>
    {showAddRoom && <form onSubmit={addRoom} className="mb-5 grid gap-3 rounded-2xl border border-indigo-400/30 bg-indigo-500/10 p-4 sm:grid-cols-2"><input required placeholder="Room name" value={newRoom.name} onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm" /><input required placeholder="Department" value={newRoom.department} onChange={(e) => setNewRoom({ ...newRoom, department: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm" /><input placeholder="Building / location" value={newRoom.building} onChange={(e) => setNewRoom({ ...newRoom, building: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm" /><input placeholder="Meter ID (optional)" value={newRoom.meterId} onChange={(e) => setNewRoom({ ...newRoom, meterId: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm" /><div className="flex gap-2 sm:col-span-2"><button disabled={busy} className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-bold">Save room</button><button type="button" onClick={() => setShowAddRoom(false)} className="rounded-xl border border-slate-600 px-4 py-2 text-sm">Cancel</button></div></form>}
    <form onSubmit={submit} className="space-y-5"><div><label className="block text-sm font-semibold text-slate-300">Facility / room</label><div className="mt-2 flex gap-2"><select value={form.room} onChange={(e) => { const room = roomOptions.find((item) => item.name === e.target.value); setForm({ ...form, room: room?.name || '', department: room?.department || '' }); }} className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm">{roomOptions.map((room) => <option key={room.id} value={room.name}>{room.name} — {room.department}</option>)}</select><button type="button" onClick={deleteSelectedRoom} disabled={busy || !selectedRoom} className="rounded-xl border border-rose-400/40 px-4 py-3 text-sm font-bold text-rose-300 disabled:opacity-40">Delete</button></div></div><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold text-slate-300">Department<input readOnly value={form.department} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-sm text-slate-400" /></label><label className="text-sm font-semibold text-slate-300">Occupancy<select value={form.occupancy} onChange={(e) => setForm({ ...form, occupancy: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm"><option>Vacant</option><option>Occupied (Low)</option><option>Occupied (Full)</option></select></label></div><div className="grid gap-4 sm:grid-cols-3">{[['kwh', 'Energy (kWh)', '0.01'], ['voltage', 'Voltage (V)', '0.1'], ['powerFactor', 'Power factor', '0.01']].map(([key, label, step]) => <label key={key} className="text-sm font-semibold text-slate-300">{label}<input required={key === 'kwh'} type="number" step={step} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></label>)}</div><label className="block text-sm font-semibold text-slate-300">Notes<textarea rows="3" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="mt-2 w-full resize-none rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm" /></label>{wasteRisk && <div className="flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200"><TriangleAlert className="h-5 w-5 shrink-0" />Vacant-room load will be flagged as a potential waste anomaly.</div>}{message && <div className={`flex gap-3 rounded-xl border p-4 text-sm ${message.type === 'error' ? 'border-rose-500/30 bg-rose-500/10 text-rose-200' : message.type === 'warning' ? 'border-amber-500/30 bg-amber-500/10 text-amber-200' : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'}`}>{message.type === 'error' ? <TriangleAlert className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}{message.text}</div>}<button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-400 via-pink-400 to-indigo-500 px-4 py-3 font-extrabold text-white disabled:opacity-60">{busy ? <><Loader2 className="h-5 w-5 animate-spin" /> Sending to FastAPI…</> : 'Submit reading'}</button></form></section><aside className="space-y-4"><div className="worker-workflow-card rounded-3xl border border-emerald-500/20 bg-emerald-950/20 p-6"><ShieldCheck className="h-7 w-7 text-emerald-500" /><h3 className="mt-4 font-bold">Connected workflow</h3><p className="mt-2 text-sm leading-6 text-slate-500">FastAPI authenticates this station, validates the payload, and forwards it to the shared readings API.</p></div><div className="worker-link-card rounded-3xl border border-slate-800 bg-slate-900/70 p-6 text-sm"><p className="font-semibold">Need the main dashboard?</p><a href={import.meta.env.VITE_MAIN_SITE_URL || '/'} target={import.meta.env.VITE_MAIN_SITE_URL ? '_blank' : undefined} rel={import.meta.env.VITE_MAIN_SITE_URL ? 'noreferrer' : undefined} className="mt-3 inline-block text-indigo-500">Open PowerShare dashboard →</a></div></aside></main></div>;
}
