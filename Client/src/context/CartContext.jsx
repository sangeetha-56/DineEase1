import { createContext, useContext, useEffect, useState } from 'react';
import { TAX_RATE } from '../services/api';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  // The cart lives in localStorage until the order is placed (then it is saved in MongoDB)
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('dineease_cart') || '[]'));

  useEffect(() => { localStorage.setItem('dineease_cart', JSON.stringify(items)); }, [items]);

  const add = (food) =>
    setItems((prev) => {
      const found = prev.find((i) => i.food._id === food._id);
      if (found) return prev.map((i) => (i.food._id === food._id ? { ...i, quantity: Math.min(i.quantity + 1, 20) } : i));
      return [...prev, { food, quantity: 1 }];
    });
  const setQty = (id, quantity) =>
    setItems((prev) => prev.map((i) => (i.food._id === id ? { ...i, quantity: Math.max(1, Math.min(20, quantity)) } : i)));
  const remove = (id) => setItems((prev) => prev.filter((i) => i.food._id !== id));
  const clear = () => setItems([]);

  const subtotal = items.reduce((s, i) => s + i.food.price * i.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, clear, subtotal, tax, total: subtotal + tax, count }}>
      {children}
    </CartContext.Provider>
  );
}
