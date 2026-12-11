import { useEffect, useState } from 'react';
import { Users, Soup, CalendarCheck, ReceiptText, IndianRupee } from 'lucide-react';
import api, { fmtDate, fmtDateTime, fmtTime, money } from '../services/api';
import { Loader, StatusBadge } from '../components/ui';

export default function Overview() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/admin/stats').then((r) => setData(r.data)); }, []);
  if (!data) return <Loader />;

  const { totals, sales, reservationStats, recentOrders, recentReservations } = data;
  const cards = [
    ['Customers', totals.customers, Users], ['Food items', totals.foods, Soup],
    ['Reservations', totals.reservations, CalendarCheck], ['Orders', totals.orders, ReceiptText],
    ['Revenue', money(totals.revenue), IndianRupee],
  ];
  const maxSale = Math.max(...sales.map((s) => s.total), 1);
  const maxRes = Math.max(...Object.values(reservationStats), 1);

  return (
    <>
      <div className="page-head"><h1>Overview</h1><p className="muted">Live numbers from your database. Revenue excludes cancelled orders.</p></div>
      <div className="stat-grid">
        {cards.map(([label, value, Icon]) => (<div className="stat" key={label}><Icon size={20} /><span className="muted">{label}</span><strong>{value}</strong></div>))}
      </div>

      <div className="grid-2 wide-gap">
        <div className="card">
          <h3>Sales, last 7 days</h3>
          <div className="bars">
            {sales.map((s) => (
              <div className="bar-col" key={s.date} title={`${s.count} orders`}>
                <span className="bar-val">{s.total ? money(s.total) : ''}</span>
                <div className="bar" style={{ height: `${(s.total / maxSale) * 100}%` }} />
                <span className="bar-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h3>Reservations by status</h3>
          <div className="hbars">
            {Object.entries(reservationStats).map(([s, n]) => (
              <div className="hbar" key={s}><span>{s}</span><div><i style={{ width: `${(n / maxRes) * 100}%` }} /></div><b>{n}</b></div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid-2 wide-gap">
        <div className="card">
          <h3>Recent orders</h3>
          {recentOrders.length === 0 ? <p className="muted">No orders yet.</p> : (
            <ul className="mini-list">
              {recentOrders.map((o) => (<li key={o._id}><div><b>{o.user?.name || 'Deleted user'}</b><span className="muted">{fmtDateTime(o.createdAt)}</span></div><div className="mini-end"><b>{money(o.total)}</b><StatusBadge status={o.status} /></div></li>))}
            </ul>
          )}
        </div>
        <div className="card">
          <h3>Recent reservations</h3>
          {recentReservations.length === 0 ? <p className="muted">No reservations yet.</p> : (
            <ul className="mini-list">
              {recentReservations.map((r) => (<li key={r._id}><div><b>{r.user?.name || 'Deleted user'}</b><span className="muted">{fmtDate(r.date)}, {fmtTime(r.time)} · Table {r.table?.number}</span></div><StatusBadge status={r.status} /></li>))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
