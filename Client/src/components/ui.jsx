import { X, Loader2, UtensilsCrossed } from 'lucide-react';

export const Loader = ({ label = 'Loading…' }) => (
  <div className="loader"><Loader2 className="spin" size={28} /><span>{label}</span></div>
);

export const StatusBadge = ({ status }) => (
  <span className={`badge badge-${String(status).toLowerCase().replace(/\s/g, '-')}`}>{status}</span>
);

export const Empty = ({ icon: Icon = UtensilsCrossed, title, children }) => (
  <div className="empty"><Icon size={36} /><h3>{title}</h3>{children}</div>
);

export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head"><h3>{title}</h3><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function FoodImage({ src, name, className = '' }) {
  return src
    ? <img className={className} src={src} alt={name} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
    : null;
}
