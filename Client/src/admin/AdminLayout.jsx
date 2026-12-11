import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Soup, CalendarCheck, ReceiptText, Users, UserCog, Menu, X, LogOut, Globe, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
  ['/admin', 'Overview', LayoutDashboard, true],
  ['/admin/foods', 'Food items', Soup],
  ['/admin/reservations', 'Reservations', CalendarCheck],
  ['/admin/orders', 'Orders', ReceiptText],
  ['/admin/customers', 'Customers', Users],
  ['/admin/profile', 'My profile', UserCog],
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="admin">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="logo light"><UtensilsCrossed size={22} /> DineEase</div>
        <span className="side-role">Admin · {user.name}</span>
        <nav>
          {links.map(([to, label, Icon, end]) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}><Icon size={18} /> {label}</NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <Link to="/" onClick={() => setOpen(false)}><Globe size={18} /> View website</Link>
          <button onClick={() => { logout(); navigate('/login'); }}><LogOut size={18} /> Log out</button>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="admin-main">
        <div className="admin-top"><button className="icon-btn" onClick={() => setOpen(!open)} aria-label="Toggle sidebar">{open ? <X /> : <Menu />}</button><strong>DineEase Admin</strong></div>
        <div className="admin-content"><Outlet /></div>
      </div>
    </div>
  );
}
