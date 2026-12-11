import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, UtensilsCrossed, LogOut, User, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const close = () => setOpen(false);

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="logo" onClick={close}><UtensilsCrossed size={22} /> DineEase</Link>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/" end onClick={close}>Home</NavLink>
          <NavLink to="/menu" onClick={close}>Menu</NavLink>
          <NavLink to="/reserve" onClick={close}>Book a Table</NavLink>
          {user && !isAdmin && <NavLink to="/orders" onClick={close}>My Orders</NavLink>}
          {user && !isAdmin && <NavLink to="/reservations" onClick={close}>My Bookings</NavLink>}
          {isAdmin && <NavLink to="/admin" onClick={close}><LayoutDashboard size={15} /> Admin Dashboard</NavLink>}
          <div className="nav-auth-mobile">
            {user ? <button className="btn btn-ghost" onClick={() => { logout(); close(); navigate('/'); }}>Log out</button>
              : <><Link className="btn btn-ghost" to="/login" onClick={close}>Log in</Link><Link className="btn" to="/register" onClick={close}>Sign up</Link></>}
          </div>
        </nav>
        <div className="nav-actions">
          <Link to="/cart" className="cart-link" aria-label={`Cart, ${count} items`}>
            <ShoppingBag size={20} />{count > 0 && <span className="cart-count">{count}</span>}
          </Link>
          {user ? (
            <>
              <Link to="/profile" className="nav-user"><User size={16} /> {user.name.split(' ')[0]}</Link>
              <button className="icon-btn desktop-only" onClick={() => { logout(); navigate('/'); }} aria-label="Log out" title="Log out"><LogOut size={18} /></button>
            </>
          ) : (
            <span className="desktop-only nav-btns"><Link className="btn btn-ghost" to="/login">Log in</Link><Link className="btn" to="/register">Sign up</Link></span>
          )}
          <button className="icon-btn burger" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
    </header>
  );
}
