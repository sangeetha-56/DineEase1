import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, ChefHat, Flame, Leaf, Quote, Tag } from 'lucide-react';
import api from '../services/api';
import FoodCard from '../components/FoodCard';
import { Loader } from '../components/ui';

const HERO = 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=75';
const ABOUT = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=75';

const offers = [
  { icon: Tag, title: 'Weekday lunch, 20% off', text: 'Order any main course between 12 and 3 PM, Monday to Friday.' },
  { icon: Flame, title: 'Family feast for six', text: 'Starters, two mains and desserts for the table at a fixed price.' },
  { icon: Leaf, title: 'Sweet finish on us', text: 'Complimentary dessert with every booking for parties of eight or more.' },
];

const reviews = [
  { name: 'Ananya R.', text: 'Booked a table for our anniversary in two taps. The butter chicken was the best I have had in the city.' },
  { name: 'Karthik M.', text: 'Ordered ahead for a team lunch and everything was hot and ready when we walked in.' },
  { name: 'Priya S.', text: 'Warm service, beautiful room, and the molten chocolate cake deserves its own fan club.' },
];

export default function Home() {
  const [foods, setFoods] = useState(null);
  useEffect(() => { api.get('/foods').then((r) => setFoods(r.data)).catch(() => setFoods([])); }, []);

  const featured = foods?.filter((f) => f.isFeatured).slice(0, 4) || [];
  const popular = foods?.filter((f) => !f.isFeatured).slice(0, 4) || [];

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <h1>Good food, a table waiting for you.</h1>
            <p className="lead">DineEase brings the whole restaurant to your phone: reserve the perfect table, order your favourites ahead, and follow every dish from kitchen to table.</p>
            <div className="hero-cta">
              <Link to="/menu" className="btn btn-lg">Explore Menu</Link>
              <Link to="/reserve" className="btn btn-lg btn-outline"><CalendarCheck size={18} /> Book a Table</Link>
            </div>
          </div>
          <div className="hero-photo"><img src={HERO} alt="Warmly lit restaurant dining room" onError={(e) => (e.currentTarget.style.display = 'none')} /></div>
        </div>
      </section>

      <section className="section container about">
        <img src={ABOUT} alt="Restaurant interior" onError={(e) => (e.currentTarget.style.display = 'none')} />
        <div>
          <h2>A kitchen that cooks the way you eat at home</h2>
          <p>Since opening our doors on Church Street, we have cooked from one rule: honest ingredients, patient technique, no shortcuts. Our menu moves between North Indian classics and Mediterranean comfort food, all served in a room made for long conversations.</p>
          <p className="ficon"><ChefHat size={18} /> Cooked fresh to order, every day.</p>
        </div>
      </section>

      <section className="section container">
        <div className="section-head"><h2>Featured dishes</h2><Link to="/menu">See full menu</Link></div>
        {!foods ? <Loader /> : <div className="food-grid">{featured.map((f) => <FoodCard key={f._id} food={f} />)}</div>}
      </section>

      <section className="section container">
        <div className="section-head"><h2>Popular with our guests</h2></div>
        {!foods ? <Loader /> : <div className="food-grid">{popular.map((f) => <FoodCard key={f._id} food={f} />)}</div>}
      </section>

      <section className="section band">
        <div className="container">
          <div className="section-head"><h2>Special offers</h2></div>
          <div className="offer-grid">
            {offers.map((o) => (<div className="offer" key={o.title}><o.icon size={24} /><h3>{o.title}</h3><p>{o.text}</p></div>))}
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-head"><h2>What guests say</h2></div>
        <div className="review-grid">
          {reviews.map((r) => (<figure className="review" key={r.name}><Quote size={22} /><blockquote>{r.text}</blockquote><figcaption>{r.name}</figcaption></figure>))}
        </div>
      </section>
    </>
  );
}
