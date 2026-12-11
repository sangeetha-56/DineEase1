import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import api, { errMsg, money, CATEGORIES } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Loader, Modal, Empty, FoodImage } from '../components/ui';

const blank = { name: '', description: '', price: '', category: 'Main Course', stock: 100, imageUrl: '', isAvailable: true, isFeatured: false };

export default function Foods() {
  const [foods, setFoods] = useState(null);
  const [editing, setEditing] = useState(null);   // null = closed, {} = form data
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const load = () => api.get('/foods').then((r) => setFoods(r.data));
  useEffect(() => { load(); }, []);

  const openForm = (food) => { setFile(null); setEditing(food ? { ...food, imageUrl: food.image?.startsWith('/uploads') ? '' : food.image || '' } : { ...blank }); };
  const set = (k, v) => setEditing((e) => ({ ...e, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      // FormData lets us send text fields and an image file together
      const fd = new FormData();
      ['name', 'description', 'price', 'category', 'stock', 'imageUrl', 'isAvailable', 'isFeatured'].forEach((k) => fd.append(k, editing[k] ?? ''));
      if (file) fd.append('image', file);
      if (editing._id) await api.put(`/foods/${editing._id}`, fd); else await api.post('/foods', fd);
      toast.success(editing._id ? 'Food item updated' : 'Food item added');
      setEditing(null); load();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const remove = async (f) => {
    if (!window.confirm(`Delete "${f.name}"? This cannot be undone.`)) return;
    try { await api.delete(`/foods/${f._id}`); toast.success('Food item deleted'); load(); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <>
      <div className="page-head flex-between"><div><h1>Food items</h1><p className="muted">{foods?.length ?? 0} items on the menu</p></div><button className="btn" onClick={() => openForm()}><Plus size={18} /> Add food item</button></div>
      {!foods ? <Loader /> : foods.length === 0 ? <Empty title="No food items"><button className="btn" onClick={() => openForm()}>Add your first dish</button></Empty> : (
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Item</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {foods.map((f) => (
                <tr key={f._id}>
                  <td><div className="cell-item"><div className="cart-thumb sm"><span>{f.name[0]}</span><FoodImage src={f.image} name={f.name} /></div><div><b>{f.name}</b>{f.isFeatured && <span className="tag">Featured</span>}</div></div></td>
                  <td>{f.category}</td><td>{money(f.price)}</td><td>{f.stock}</td>
                  <td><span className={`badge ${f.isAvailable ? 'badge-confirmed' : 'badge-cancelled'}`}>{f.isAvailable ? 'Available' : 'Hidden'}</span></td>
                  <td className="actions"><button className="icon-btn" onClick={() => openForm(f)} aria-label={`Edit ${f.name}`}><Pencil size={17} /></button><button className="icon-btn danger" onClick={() => remove(f)} aria-label={`Delete ${f.name}`}><Trash2 size={17} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <Modal title={editing._id ? 'Edit food item' : 'Add food item'} onClose={() => setEditing(null)} wide>
          <form onSubmit={save} className="form-stack">
            <label>Name<input required maxLength={80} value={editing.name} onChange={(e) => set('name', e.target.value)} /></label>
            <label>Description<textarea required rows={3} maxLength={400} value={editing.description} onChange={(e) => set('description', e.target.value)} /></label>
            <div className="grid-3">
              <label>Price (₹)<input type="number" required min={1} step="0.01" value={editing.price} onChange={(e) => set('price', e.target.value)} /></label>
              <label>Category<select value={editing.category} onChange={(e) => set('category', e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label>Stock<input type="number" min={0} value={editing.stock} onChange={(e) => set('stock', e.target.value)} /></label>
            </div>
            <div className="grid-2">
              <label>Image URL<input type="url" placeholder="https://…" value={editing.imageUrl} onChange={(e) => set('imageUrl', e.target.value)} /></label>
              <label>…or upload an image (max 2 MB)<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} /></label>
            </div>
            <div className="checks">
              <label className="check"><input type="checkbox" checked={!!editing.isAvailable} onChange={(e) => set('isAvailable', e.target.checked)} /> Available to order</label>
              <label className="check"><input type="checkbox" checked={!!editing.isFeatured} onChange={(e) => set('isFeatured', e.target.checked)} /> Show as featured</label>
            </div>
            <div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button className="btn" disabled={busy}>{busy ? <Loader2 className="spin" size={18} /> : 'Save item'}</button></div>
          </form>
        </Modal>
      )}
    </>
  );
}
