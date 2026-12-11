import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import MyOrders from '../customer/MyOrders';
import MyReservations from '../customer/MyReservations';

// Used by customers (/profile) and admins (/admin/profile).  Admins don't see history tabs.
export default function Profile() {
  const { user, updateUser, isAdmin } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('details');
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [busy, setBusy] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault(); setBusy(true);
    try { updateUser((await api.put('/profile/me', form)).data); toast.success('Profile updated'); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  const savePassword = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      await api.put('/profile/change-password', pw);
      setPw({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed');
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const tabs = [['details', 'Details'], ['password', 'Password'], ...(isAdmin ? [] : [['bookings', 'Booking history'], ['orders', 'Order history']])];

  return (
    <div className={isAdmin ? '' : 'container section narrow'}>
      <div className="page-head"><h1>My profile</h1><p className="muted">{user.email} · {isAdmin ? 'Administrator' : 'Customer'}</p></div>
      <div className="tabs">{tabs.map(([k, l]) => (<button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>))}</div>

      {tab === 'details' && (
        <form className="card form-card" onSubmit={saveProfile}>
          <label>Full name<input required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Email<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>Phone number<input type="tel" required pattern="[0-9+\-\s]{7,15}" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <button className="btn" disabled={busy}>{busy ? <Loader2 className="spin" size={18} /> : 'Save changes'}</button>
        </form>
      )}
      {tab === 'password' && (
        <form className="card form-card" onSubmit={savePassword}>
          <label>Current password<input type="password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} autoComplete="current-password" /></label>
          <label>New password<input type="password" required minLength={6} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} autoComplete="new-password" /></label>
          <label>Confirm new password<input type="password" required value={pw.confirmPassword} onChange={(e) => setPw({ ...pw, confirmPassword: e.target.value })} autoComplete="new-password" /></label>
          <button className="btn" disabled={busy}>{busy ? <Loader2 className="spin" size={18} /> : 'Update password'}</button>
        </form>
      )}
      {tab === 'bookings' && <MyReservations embedded />}
      {tab === 'orders' && <MyOrders embedded />}
    </div>
  );
}
