import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ReceiptText, Check } from 'lucide-react';
import api, { errMsg, fmtDateTime, money } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Loader, Empty, Modal, StatusBadge } from '../components/ui';

const STEPS = ['Placed', 'Confirmed', 'Preparing', 'Ready', 'Delivered'];

export default function MyOrders({ embedded }) {
  const [list, setList] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [billOrder, setBillOrder] = useState(null);
  const notifiedReadyIds = useRef(new Set());
  const toast = useToast();

  const load = () =>
    api
      .get('/orders/my')
      .then((r) => {
        const orders = r.data || [];
        orders.forEach((o) => {
          if (o.status === 'Ready' && !notifiedReadyIds.current.has(o._id)) {
            notifiedReadyIds.current.add(o._id);
            (toast.info || toast.success)('Your food and table is ready now!');
          }
        });
        setList(orders);
      })
      .catch(() => setList([]));

  // Refresh every 15 seconds so the status tracker stays current
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this order?')) return;
    try { await api.put(`/orders/${id}/cancel`); toast.success('Order cancelled'); load(); } catch (err) { toast.error(errMsg(err)); }
  };

  const getDraft = (o) => drafts[o._id] ?? { rating: o.rating || 5, feedback: o.feedback || '' };

  const setDraft = (id, patch) =>
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || { rating: 5, feedback: '' }), ...patch },
    }));

  const sendFeedback = async (e, o) => {
    e.preventDefault();
    const d = getDraft(o);
    setSavingId(o._id);
    try {
      await api.put(`/orders/${o._id}/feedback`, { rating: d.rating, feedback: d.feedback });
      toast.success('Feedback submitted');
      load();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSavingId(null);
    }
  };

  const renderOrder = (o) => {
    const step = STEPS.indexOf(o.status);
    const d = getDraft(o);
    return (
      <div className="card order-card" key={o._id}>
        <div className="order-head">
          <div><h3>Order #{o._id.slice(-6).toUpperCase()}</h3><span className="muted">{fmtDateTime(o.createdAt)} · {o.paymentMethod} ({o.paymentStatus})</span></div>
          <StatusBadge status={o.status} />
        </div>
        {o.status === 'Ready' && (
          <p className="notice">Your food and table is ready now!</p>
        )}
        {o.status !== 'Cancelled' && (
          <ol className="tracker">
            {STEPS.map((s, i) => (<li key={s} className={i <= step ? 'done' : ''}><span>{i < step ? <Check size={12} /> : i + 1}</span>{s}</li>))}
          </ol>
        )}
        <ul className="order-items">
          {o.items.map((i) => (<li key={i._id}><span>{i.quantity} × {i.name}</span><span>{money(i.price * i.quantity)}</span></li>))}
        </ul>
        <div className="order-foot">
          <span className="muted">Subtotal {money(o.subtotal)} + GST {money(o.tax)}</span>
          <strong>Total {money(o.total)}</strong>
        </div>
        {o.status === 'Placed' && <button className="btn btn-sm btn-outline danger-btn" onClick={() => cancel(o._id)}>Cancel order</button>}
        {o.status === 'Delivered' && (
          <>
            <div style={{ marginTop: 10 }}>
              <button className="btn btn-sm btn-outline" type="button" onClick={() => setBillOrder(o)}>
                Get Bill
              </button>
            </div>
            <form className="stack" onSubmit={(e) => sendFeedback(e, o)} style={{ marginTop: 12 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <label htmlFor={`rating-${o._id}`}><strong>Feedback</strong> · Rating:</label>
                <select
                  id={`rating-${o._id}`}
                  value={d.rating}
                  onChange={(e) => setDraft(o._id, { rating: Number(e.target.value) })}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} / 5</option>
                  ))}
                </select>
                {o.rating && <span className="muted">Saved: {o.rating}/5</span>}
              </div>
              <input
                type="text"
                maxLength={500}
                placeholder="Write your feedback about this order..."
                value={d.feedback}
                onChange={(e) => setDraft(o._id, { feedback: e.target.value })}
              />
              <div>
                <button className="btn btn-sm" type="submit" disabled={savingId === o._id}>
                  {savingId === o._id ? 'Saving...' : o.rating ? 'Update feedback' : 'Submit feedback'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    );
  };

  const completed = (list || []).filter((o) => o.status === 'Delivered');
  const active = (list || []).filter((o) => o.status !== 'Delivered');

  const body = !list ? <Loader /> : list.length === 0
    ? <Empty icon={ReceiptText} title="No orders yet"><Link className="btn" to="/menu">Browse the menu</Link></Empty>
    : (
      <>
        <div className="stack">
          {active.length > 0 && (
            <div className="stack">
              <h2>Active orders</h2>
              {active.map(renderOrder)}
            </div>
          )}
          {completed.length > 0 && (
            <div className="stack">
              <h2>Completed</h2>
              {completed.map(renderOrder)}
            </div>
          )}
        </div>
        {billOrder && (
          <Modal title={`Bill — Order #${billOrder._id.slice(-6).toUpperCase()}`} onClose={() => setBillOrder(null)}>
            <p className="muted">{fmtDateTime(billOrder.createdAt)} · {billOrder.paymentMethod} · {billOrder.paymentStatus}</p>
            <ul className="order-items">
              {billOrder.items.map((i) => (
                <li key={i._id}>
                  <span>{i.quantity} × {i.name} ({money(i.price)})</span>
                  <span>{money(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="sum-row"><span>Subtotal</span><span>{money(billOrder.subtotal)}</span></div>
            <div className="sum-row"><span>GST</span><span>{money(billOrder.tax)}</span></div>
            <div className="sum-row total"><span>Total</span><span>{money(billOrder.total)}</span></div>
            <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
              <button className="btn btn-sm" type="button" onClick={() => window.print()}>Print Bill</button>
              <button className="btn btn-sm btn-outline" type="button" onClick={() => setBillOrder(null)}>Close</button>
            </div>
          </Modal>
        )}
      </>
    );

  return embedded ? body : <div className="container section narrow"><div className="page-head"><h1>My orders</h1></div>{body}</div>;
}