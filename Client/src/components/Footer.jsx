import { Link } from 'react-router-dom';
import { UtensilsCrossed, MapPin, Phone, Mail, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="container footer-grid">
        <div>
          <div className="logo light"><UtensilsCrossed size={22} /> DineEase</div>
          <p>Seasonal cooking, unhurried evenings. Reserve your table or order ahead – we'll have it ready.</p>
        </div>
        <div>
          <h4>Visit us</h4>
          <p className="ficon"><MapPin size={16} /> 24 Church Street, Bengaluru 560001</p>
          <p className="ficon"><Clock size={16} /> Daily, 12:00 PM – 11:00 PM</p>
        </div>
        <div>
          <h4>Get in touch</h4>
          <p className="ficon"><Phone size={16} /> +91 8073798356</p>
          <p className="ficon"><Mail size={16} /> hello@dineease.com</p>
        </div>
        <div>
          <h4>Quick links</h4>
          <p><Link to="/menu">Menu</Link></p>
          <p><Link to="/reserve">Book a table</Link></p>
          <p><Link to="/orders">Track an order</Link></p>
        </div>
      </div>
      <div className="container footer-bottom">© {new Date().getFullYear()} DineEase. All rights reserved.</div>
    </footer>
  );
}
