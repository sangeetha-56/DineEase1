import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarX2, Users, Armchair } from 'lucide-react';
import api, { errMsg, fmtDate, fmtTime } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Loader, Empty, StatusBadge } from '../components/ui';

export default function MyReservations({ embedded }) {
  const [list, setList] = useState(null);
  const toast = useToast();
  const load = () => api.get('/reservations/my').then((r) => setList(r.data)).catch(() => setList([]));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    try { await api.delete(`/reservations/${id}`); toast.success('Reservation cancelled'); load(); } catch (err) { toast.error(errMsg(err)); }
  };

  const body = !list ? <Loader /> : list.length === 0
    ? <Empty icon={CalendarX2} title="No reservations yet"><Link className="btn" to="/reserve">Book a table</Link></Empty>
    : (
      <div className="stack">
        {list.map((r) => (
          <div className="card row-card" key={r._id}>
            <div>
              <h3>{fmtDate(r.date)} · {fmtTime(r.time)}</h3>
              <p className="muted ficon"><Armchair size={15} /> Table {r.table?.number} ({r.table?.location}) <Users size={15} /> {r.guests} guests</p>
              {r.specialRequests && <p className="muted">Note: {r.specialRequests}</p>}
            </div>
            <div className="row-end">
              <StatusBadge status={r.status} />
              {['Pending', 'Confirmed'].includes(r.status) && <button className="btn btn-sm btn-outline danger-btn" onClick={() => cancel(r._id)}>Cancel</button>}
            </div>
          </div>
        ))}
      </div>
    );

  return embedded ? body : <div className="container section narrow"><div className="page-head"><h1>My bookings</h1></div>{body}</div>;
}
