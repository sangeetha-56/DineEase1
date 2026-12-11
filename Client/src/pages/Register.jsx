import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errMsg } from '../services/api';

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
    setBusy(true);
    try {
      await register(form);
      toast.success('Account created. Welcome to DineEase!');
      navigate('/', { replace: true });
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <section className="auth">
      <form className="auth-card" onSubmit={submit}>
        <h1>Create your account</h1>
        <p className="muted">It takes under a minute.</p>
        <label>Full name<input required minLength={2} value={form.name} onChange={set('name')} autoComplete="name" /></label>
        <label>Email<input type="email" required value={form.email} onChange={set('email')} autoComplete="email" /></label>
        <label>Phone number<input type="tel" required pattern="[0-9+\-\s]{7,15}" title="7–15 digits" value={form.phone} onChange={set('phone')} autoComplete="tel" /></label>
        <div className="grid-2">
          <label>Password<input type="password" required minLength={6} value={form.password} onChange={set('password')} autoComplete="new-password" /></label>
          <label>Confirm password<input type="password" required value={form.confirmPassword} onChange={set('confirmPassword')} autoComplete="new-password" /></label>
        </div>
        <button className="btn btn-block" disabled={busy}>{busy ? <Loader2 className="spin" size={18} /> : 'Sign up'}</button>
        <p className="muted center">Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </section>
  );
}
