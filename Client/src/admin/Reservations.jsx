import { useEffect, useState } from 'react';
import { CalendarX2 } from 'lucide-react';
import api, { errMsg, fmtDate, fmtTime } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Loader, Empty, StatusBadge } from '../components/ui';

const FILTERS = ['All', 'Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'];

export default function Reservations() {
  const [list, setList] = useState(null);
  const [filter, setFilter] = useState('All');
  const toast = useToast();

  const load = () => api.get('/reservations', { params: { status: filter === 'All' ? '' : filter } }).then((r) => setList(r.data));
  useEffect(() => { setList(null); load(); }, [filter]);

  const setStatus = async (id, status) => {
    try { await api.put(`/reservations/${id}/status`, { status }); toast.success(`Reservation ${status.toLowerCase()}`); load(); } catch (err) { toast.error(errMsg(err)); }
  };

  const actions = (r) => ({
    Pending: [['Confirmed', 'Confirm', ''], ['Rejected', 'Reject', 'danger-btn'], ['Cancelled', 'Cancel', 'danger-btn']],
    Confirmed: [['Completed', 'Mark completed', ''], ['Cancelled', 'Cancel', 'danger-btn']],
  }[r.status] || []);

  return (
    <>
      <div className="page-head"><h1>Reservations</h1></div>
      <div className="pills">{FILTERS.map((f) => <button key={f} className={`pill ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>)}</div>
      {!list ? <Loader /> : list.length === 0 ? <Empty icon={CalendarX2} title="No reservations found" /> : (
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Customer</th><th>Date & time</th><th>Table</th><th>Guests</th><th>Requests</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r._id}>
                  <td><b>{r.user?.name || 'Deleted user'}</b><br /><span className="muted">{r.user?.phone}<br />{r.user?.email}</span></td>
                  <td>{fmtDate(r.date)}<br />{fmtTime(r.time)}</td>
                  <td>#{r.table?.number} · {r.table?.location}</td><td>{r.guests}</td>
                  <td className="wrap-cell">{r.specialRequests || '–'}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td><div className="btn-row">{actions(r).map(([s, label, cls]) => (<button key={s} className={`btn btn-sm btn-outline ${cls}`} onClick={() => setStatus(r._id, s)}>{label}</button>))}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
