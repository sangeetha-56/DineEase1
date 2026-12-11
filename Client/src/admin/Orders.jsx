import { useEffect, useState } from 'react';
import { Eye, ReceiptText } from 'lucide-react';
import api, { errMsg, fmtDateTime, money } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Loader, Empty, Modal, StatusBadge } from '../components/ui';

const STATUSES = ['Placed', 'Confirmed', 'Preparing', 'Ready', 'Delivered', 'Cancelled'];

export default function Orders() {
  const [list, setList] = useState(null);
  const [filter, setFilter] = useState('All');
  const [detail, setDetail] = useState(null);
  const toast = useToast();

  const load = () => api.get('/orders', { params: { status: filter === 'All' ? '' : filter } }).then((r) => setList(r.data));
  useEffect(() => { setList(null); load(); }, [filter]);

  const setStatus = async (id, status) => {
    try { await api.put(`/orders/${id}/status`, { status }); toast.success(`Order marked ${status.toLowerCase()}`); load(); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <>
      <div className="page-head"><h1>Orders</h1></div>
      <div className="pills">{['All', ...STATUSES].map((f) => <button key={f} className={`pill ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>)}</div>
      {!list ? <Loader /> : list.length === 0 ? <Empty icon={ReceiptText} title="No orders found" /> : (
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map((o) => (
                <tr key={o._id}>
                  <td><b>#{o._id.slice(-6).toUpperCase()}</b><br /><span className="muted">{fmtDateTime(o.createdAt)}</span></td>
                  <td>{o.user?.name || 'Deleted user'}<br /><span className="muted">{o.user?.phone}</span></td>
                  <td>{o.items.map((i) => (<div key={i._id}>{i.quantity} × {i.name}</div>))}</td>
                  <td><b>{money(o.total)}</b></td>
                  <td>{o.paymentMethod}<br /><span className="muted">{o.paymentStatus}</span></td>
                  <td>
                    {o.status === 'Cancelled' ? <StatusBadge status="Cancelled" /> : (
                      <select className="status-select" value={o.status} onChange={(e) => setStatus(o._id, e.target.value)} aria-label="Update status">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                    )}
                  </td>
                  <td className="actions"><button className="icon-btn" onClick={() => setDetail(o)} aria-label="View details"><Eye size={18} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {detail && (
        <Modal title={`Order #${detail._id.slice(-6).toUpperCase()}`} onClose={() => setDetail(null)}>
          <p><b>{detail.user?.name}</b><br /><span className="muted">{detail.user?.email} · {detail.user?.phone}</span></p>
          <ul className="order-items">{detail.items.map((i) => (<li key={i._id}><span>{i.quantity} × {i.name} ({money(i.price)})</span><span>{money(i.price * i.quantity)}</span></li>))}</ul>
          <div className="sum-row"><span>Subtotal</span><span>{money(detail.subtotal)}</span></div>
          <div className="sum-row"><span>GST</span><span>{money(detail.tax)}</span></div>
          <div className="sum-row total"><span>Total</span><span>{money(detail.total)}</span></div>
          <p className="muted">{detail.paymentMethod} · {detail.paymentStatus}</p>
          {detail.notes && <p className="notice">Kitchen note: {detail.notes}</p>}
        </Modal>
      )}
    </>
  );
}