import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, MapPin, Loader2, CalendarDays } from 'lucide-react';
import api, { errMsg, fmtDate, fmtTime, TIME_SLOTS } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const todayStr = () => new Date().toLocaleDateString('en-CA');
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

export default function Reserve() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ date: todayStr(), time: '', guests: 2, specialRequests: '' });
  const [tables, setTables] = useState(null);
  const [tableId, setTableId] = useState('');
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);

  const slotPassed = (t) => form.date === todayStr() && toMin(t) <= nowMin();

  // Ask the backend which tables are free whenever date / time / guests change
  const loadTables = () => {
    if (!user || !form.time || !form.date || !form.guests) return setTables(null);
    setChecking(true);
    api.get('/reservations/availability', { params: { date: form.date, time: form.time, guests: form.guests } })
      .then((r) => { setTables(r.data.tables); setTableId((id) => (r.data.tables.some((t) => t._id === id) ? id : '')); })
      .catch((err) => { setTables(null); toast.error(errMsg(err)); })
      .finally(() => setChecking(false));
  };
  useEffect(loadTables, [form.date, form.time, form.guests]);

  const submit = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please log in to book a table'); return navigate('/login', { state: { from: '/reserve' } }); }
    if (!form.time) return toast.error('Choose a time slot');
    if (!tableId) return toast.error('Choose a table');
    setBusy(true);
    try {
      await api.post('/reservations', { ...form, tableId });
      toast.success('Reservation requested. We will confirm it shortly.');
      navigate('/reservations');
    } catch (err) { toast.error(errMsg(err)); loadTables(); } finally { setBusy(false); }
  };

  return (
    <div className="container section">
      <div className="page-head"><h1>Book a table</h1><p className="muted">Pick a date, time and party size – we will show the tables that are free.</p></div>
      {!user && <p className="notice" style={{ maxWidth: 760, marginBottom: '1rem' }}>Please <Link to="/login" state={{ from: '/reserve' }}>log in</Link> or <Link to="/register">sign up</Link> to see available tables and book.</p>}
      <form className="reserve-card" onSubmit={submit}>
        <div className="grid-2">
          <label>Date<input type="date" required min={todayStr()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value, time: '' })} /></label>
          <label>Guests<input type="number" min={1} max={10} required value={form.guests} onChange={(e) => setForm({ ...form, guests: Math.min(10, Math.max(1, Number(e.target.value) || 1)) })} /></label>
        </div>

        <fieldset>
          <legend>Time slot</legend>
          <div className="slots">
            {TIME_SLOTS.map((t) => (
              <button type="button" key={t} disabled={slotPassed(t)} className={`pill ${form.time === t ? 'active' : ''}`} onClick={() => setForm({ ...form, time: t })}>{fmtTime(t)}</button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Available tables</legend>
          {!form.time ? <p className="muted">Choose a time slot to see available tables.</p>
            : checking ? <p className="muted"><Loader2 className="spin" size={16} /> Checking availability…</p>
            : tables && tables.length === 0 ? <p className="muted">No tables free for {form.guests} guests at this time. Try another slot or date.</p>
            : (
              <div className="table-grid">
                {tables?.map((t) => (
                  <button type="button" key={t._id} className={`table-opt ${tableId === t._id ? 'active' : ''}`} onClick={() => setTableId(t._id)}>
                    <strong>Table {t.number}</strong>
                    <span><Users size={14} /> Seats {t.capacity}</span>
                    <span><MapPin size={14} /> {t.location}</span>
                  </button>
                ))}
              </div>
            )}
        </fieldset>

        <label>Special requests (optional)<textarea rows={3} maxLength={300} value={form.specialRequests} onChange={(e) => setForm({ ...form, specialRequests: e.target.value })} placeholder="Birthday cake, high chair, window seat…" /></label>

        {form.time && tableId && <p className="notice"><CalendarDays size={16} /> {fmtDate(form.date)} at {fmtTime(form.time)} for {form.guests} {form.guests === 1 ? 'guest' : 'guests'}. Your table is held for 90 minutes.</p>}
        <button className="btn btn-lg" disabled={busy}>{busy ? <Loader2 className="spin" size={18} /> : 'Confirm reservation'}</button>
      </form>
    </div>
  );
}
