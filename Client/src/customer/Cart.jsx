import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, Loader2, CreditCard, Banknote } from 'lucide-react';
import api, { errMsg, money, TAX_RATE } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Empty, Modal, FoodImage } from '../components/ui';

export default function Cart() {
  const { items, setQty, remove, clear, subtotal, tax, total } = useCart();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [payment, setPayment] = useState('Cash at Restaurant');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [payModal, setPayModal] = useState(false);

  if (items.length === 0) {
    return (
      <div className="container section">
        <Empty icon={ShoppingBag} title="Your cart is empty"><p className="muted">Add a few dishes to get started.</p><Link className="btn" to="/menu">Browse the menu</Link></Empty>
      </div>
    );
  }

  const placeOrder = async () => {
    if (!user) { toast.error('Please log in to place your order'); return navigate('/login', { state: { from: '/cart' } }); }
    setBusy(true);
    try {
      await api.post('/orders', { items: items.map((i) => ({ foodId: i.food._id, quantity: i.quantity })), paymentMethod: payment, notes });
      clear();
      toast.success('Order placed! You can track it here.');
      navigate('/orders');
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); setPayModal(false); }
  };

  const onPlace = () => (payment === 'Demo Online Payment' ? setPayModal(true) : placeOrder());

  return (
    <div className="container section">
      <div className="page-head"><h1>Your cart</h1></div>
      <div className="cart-layout">
        <div className="cart-items">
          {items.map(({ food, quantity }) => (
            <div className="cart-row" key={food._id}>
              <div className="cart-thumb"><span>{food.name[0]}</span><FoodImage src={food.image} name={food.name} /></div>
              <div className="cart-info"><h3>{food.name}</h3><span className="muted">{money(food.price)} each</span></div>
              <div className="qty">
                <button onClick={() => setQty(food._id, quantity - 1)} disabled={quantity <= 1} aria-label="Decrease"><Minus size={14} /></button>
                <span>{quantity}</span>
                <button onClick={() => setQty(food._id, quantity + 1)} aria-label="Increase"><Plus size={14} /></button>
              </div>
              <strong className="cart-line">{money(food.price * quantity)}</strong>
              <button className="icon-btn danger" onClick={() => remove(food._id)} aria-label={`Remove ${food.name}`}><Trash2 size={18} /></button>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h3>Order summary</h3>
          <div className="sum-row"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <div className="sum-row"><span>GST ({TAX_RATE * 100}%)</span><span>{money(tax)}</span></div>
          <div className="sum-row total"><span>Total</span><span>{money(total)}</span></div>

          <h4>Payment</h4>
          <label className={`radio ${payment === 'Cash at Restaurant' ? 'on' : ''}`}><input type="radio" checked={payment === 'Cash at Restaurant'} onChange={() => setPayment('Cash at Restaurant')} /><Banknote size={18} /> Cash at restaurant</label>
          <label className={`radio ${payment === 'Demo Online Payment' ? 'on' : ''}`}><input type="radio" checked={payment === 'Demo Online Payment'} onChange={() => setPayment('Demo Online Payment')} /><CreditCard size={18} /> Demo online payment</label>
          <label>Notes for the kitchen (optional)<textarea rows={2} maxLength={300} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Less spicy, no onions…" /></label>

          <button className="btn btn-block" onClick={onPlace} disabled={busy}>{busy ? <Loader2 className="spin" size={18} /> : 'Place order'}</button>
          <button className="btn btn-ghost btn-block" onClick={clear}>Clear cart</button>
        </aside>
      </div>

      {payModal && (
        <Modal title="Demo payment" onClose={() => !busy && setPayModal(false)}>
          <p className="muted">This is a simulated payment. No card is charged and no details are stored.</p>
          <label>Card number<input defaultValue="4242 4242 4242 4242" readOnly /></label>
          <div className="grid-2"><label>Expiry<input defaultValue="12/30" readOnly /></label><label>CVV<input defaultValue="123" readOnly /></label></div>
          <button className="btn btn-block" onClick={placeOrder} disabled={busy}>{busy ? <Loader2 className="spin" size={18} /> : `Pay ${money(total)}`}</button>
        </Modal>
      )}
    </div>
  );
}
