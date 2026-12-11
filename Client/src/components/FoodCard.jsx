import { Plus, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { money } from '../services/api';
import { FoodImage } from './ui';

export default function FoodCard({ food }) {
  const { add } = useCart();
  const toast = useToast();
  const soldOut = !food.isAvailable || food.stock < 1;

  return (
    <article className={`food-card ${soldOut ? 'sold-out' : ''}`}>
      <div className="food-img">
        <span className="food-initial">{food.name[0]}</span>
        <FoodImage src={food.image} name={food.name} />
        {food.isFeatured && <span className="chip featured"><Star size={12} /> Featured</span>}
        <span className={`chip avail ${soldOut ? 'no' : 'yes'}`}>{soldOut ? 'Unavailable' : 'Available'}</span>
      </div>
      <div className="food-body">
        <span className="food-cat">{food.category}</span>
        <h3>{food.name}</h3>
        <p>{food.description}</p>
        <div className="food-foot">
          <strong className="price">{money(food.price)}</strong>
          <button className="btn btn-sm" disabled={soldOut} onClick={() => { add(food); toast.success(`${food.name} added to cart`); }}>
            <Plus size={16} /> Add to cart
          </button>
        </div>
      </div>
    </article>
  );
}
