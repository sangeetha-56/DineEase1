import { useEffect, useState } from 'react';
import { Search, Eye, UserX, UserCheck, Users } from 'lucide-react';
import api, { errMsg, fmtDate, fmtDateTime, fmtTime, money } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Loader, Empty, Modal, StatusBadge } from '../components/ui';

export default function Customers() {
  const [list, setList] = useState(null);
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState(null);
  const toast = useToast();

  const load = () => api.get('/admin/customers', { params: { search } }).then((r) => setList(r.data));
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [search]);

  const view = async (id) => {
    try { setDetail((await api.get(`/admin/customers/${id}`)).data); } catch (err) { toast.error(errMsg(err)); }
  };
  const toggle = async (c) => {
    try {
      const { data } = await api.put(`/admin/customers/${c._id}/toggle`);
      toast.success(data.isActive ? 'Account activated' : 'Account deactivated');
      load();
      if (detail) setDetail({ ...detail, customer: data });
    } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <>
      <div className="page-head"><h1>Customers</h1></div>
      <div className="toolbar"><div className="search"><Search size={18} /><input placeholder="Search by name, email or phone" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search customers" /></div></div>
      {!list ? <Loader /> : list.length === 0 ? <Empty icon={Users} title="No customers found" /> : (
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c._id}>
                  <td><b>{c.name}</b></td><td>{c.email}</td><td>{c.phone}</td><td>{fmtDate(c.createdAt.slice(0, 10))}</td>
                  <td><span className={`badge ${c.isActive ? 'badge-confirmed' : 'badge-cancelled'}`}>{c.isActive ? 'Active' : 'Deactivated'}</span></td>
                  <td className="actions">
                    <button className="icon-btn" onClick={() => view(c._id)} aria-label="View details"><Eye size={18} /></button>
                    <button className={`icon-btn ${c.isActive ? 'danger' : ''}`} onClick={() => toggle(c)} aria-label={c.isActive ? 'Deactivate' : 'Activate'} title={c.isActive ? 'Deactivate' : 'Activate'}>{c.isActive ? <UserX size={18} /> : <UserCheck size={18} />}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {detail && (
        <Modal title={detail.customer.name} onClose={() => setDetail(null)} wide>
          <p className="muted">{detail.customer.email} · {detail.customer.phone}</p>
          <button className="btn btn-sm btn-outline" onClick={() => toggle(detail.customer)}>{detail.customer.isActive ? 'Deactivate account' : 'Activate account'}</button>
          <h4>Reservations ({detail.reservations.length})</h4>
          {detail.reservations.length === 0 ? <p className="muted">None yet.</p> : (
            <ul className="mini-list">{detail.reservations.map((r) => (<li key={r._id}><span>{fmtDate(r.date)}, {fmtTime(r.time)} · Table {r.table?.number} · {r.guests} guests</span><StatusBadge status={r.status} /></li>))}</ul>
          )}
          <h4>Orders ({detail.orders.length})</h4>
          {detail.orders.length === 0 ? <p className="muted">None yet.</p> : (
            <ul className="mini-list">{detail.orders.map((o) => (<li key={o._id}><span>{fmtDateTime(o.createdAt)} · {o.items.length} dishes · <b>{money(o.total)}</b></span><StatusBadge status={o.status} /></li>))}</ul>
          )}
        </Modal>
      )}
    </>
  );
}
