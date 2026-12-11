import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api, { CATEGORIES } from '../services/api';
import FoodCard from '../components/FoodCard';
import { Loader, Empty } from '../components/ui';

export default function Menu() {
  const [foods, setFoods] = useState(null);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  // Re-fetch (debounced) whenever filters change – filtering happens on the server
  useEffect(() => {
    const t = setTimeout(() => {
      api.get('/foods', { params: { category, search } }).then((r) => setFoods(r.data)).catch(() => setFoods([]));
    }, 250);
    return () => clearTimeout(t);
  }, [category, search]);

  return (
    <div className="container section">
      <div className="page-head"><h1>Our menu</h1><p className="muted">Everything is cooked to order. Add dishes to your cart and place your order in a minute.</p></div>
      <div className="toolbar">
        <div className="search"><Search size={18} /><input placeholder="Search dishes" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search dishes" /></div>
        <div className="pills">
          {['All', ...CATEGORIES].map((c) => (
            <button key={c} className={`pill ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
      </div>
      {!foods ? <Loader /> : foods.length === 0
        ? <Empty title="No dishes found"><p className="muted">Try a different search or category.</p></Empty>
        : <div className="food-grid">{foods.map((f) => <FoodCard key={f._id} food={f} />)}</div>}
    </div>
  );
}
