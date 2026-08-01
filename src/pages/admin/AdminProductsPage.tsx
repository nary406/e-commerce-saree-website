import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, Search, Star, Package } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Product, ProductInput } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminLayout';

const EMPTY_PRODUCT: ProductInput = {
  name: '',
  description: '',
  price: 0,
  compare_at_price: null,
  image_url: '',
  category: '',
  color: '',
  fabric: '',
  stock: 0,
  rating: 4.5,
  is_featured: false,
  is_active: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ProductInput>(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

  const loadProducts = async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) setError(err.message);
    else setProducts(data as Product[]);
    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()),
  );

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_PRODUCT);
    setError(null);
    setShowForm(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description,
      price: p.price,
      compare_at_price: p.compare_at_price,
      image_url: p.image_url,
      category: p.category,
      color: p.color,
      fabric: p.fabric,
      stock: p.stock,
      rating: p.rating,
      is_featured: p.is_featured,
      is_active: p.is_active,
    });
    setError(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null,
      image_url: form.image_url.trim(),
      category: form.category.trim(),
      color: form.color.trim(),
      fabric: form.fabric.trim(),
      stock: Number(form.stock),
      rating: Number(form.rating),
      is_featured: form.is_featured,
      is_active: form.is_active,
    };

    if (!payload.name || !payload.description || !payload.image_url || payload.price <= 0) {
      setError('Name, description, image URL, and a valid price are required.');
      setSaving(false);
      return;
    }

    if (editing) {
      const { error: err } = await supabase.from('products').update(payload).eq('id', editing.id);
      if (err) setError(err.message);
      else setShowForm(false);
    } else {
      const { error: err } = await supabase.from('products').insert(payload);
      if (err) setError(err.message);
      else setShowForm(false);
    }

    setSaving(false);
    if (!error) loadProducts();
  };

  const handleDelete = async (p: Product) => {
    const { error: err } = await supabase.from('products').delete().eq('id', p.id);
    if (err) setError(err.message);
    else {
      setConfirmDelete(null);
      loadProducts();
    }
  };

  const toggleActive = async (p: Product) => {
    await supabase.from('products').update({ is_active: !p.is_active }).eq('id', p.id);
    loadProducts();
  };

  const toggleFeatured = async (p: Product) => {
    await supabase.from('products').update({ is_featured: !p.is_featured }).eq('id', p.id);
    loadProducts();
  };

  const stats = {
    total: products.length,
    active: products.filter((p) => p.is_active).length,
    featured: products.filter((p) => p.is_featured).length,
    outOfStock: products.filter((p) => p.stock === 0).length,
  };

  return (
    <>
      <AdminPageHeader
        title="Products"
        subtitle="Inventory"
        action={
          <button onClick={openAdd} className="btn-primary">
            <Plus size={18} /> Add Product
          </button>
        }
      />

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Products', value: stats.total, icon: Package, color: 'text-ink-700 bg-ink-100' },
          { label: 'Active', value: stats.active, icon: Package, color: 'text-green-700 bg-green-100' },
          { label: 'Featured', value: stats.featured, icon: Star, color: 'text-brand-700 bg-brand-100' },
          { label: 'Out of Stock', value: stats.outOfStock, icon: Package, color: 'text-red-700 bg-red-100' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full ${color}`}>
                <Icon size={18} />
              </div>
              <div>
                <p className="text-2xl font-bold text-ink-900">{value}</p>
                <p className="text-xs text-ink-500">{label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="mt-6 flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            placeholder="Search by name or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-ink-100 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink-100 bg-ink-50 text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-ink-400">Loading products...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-ink-400">No products found.</td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-ink-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.image_url} alt={p.name} className="h-14 w-12 flex-shrink-0 rounded-lg object-cover" />
                        <div className="min-w-0">
                          <p className="line-clamp-1 font-medium text-ink-900">{p.name}</p>
                          <p className="line-clamp-1 text-xs text-ink-500">{p.color} &middot; {p.fabric}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-600">{p.category}</td>
                    <td className="px-4 py-3 font-medium text-ink-900">₹{p.price.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3">
                      <span className={p.stock === 0 ? 'font-medium text-red-600' : 'text-ink-700'}>{p.stock}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <button
                          onClick={() => toggleActive(p)}
                          className={`badge w-fit cursor-pointer ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-ink-100 text-ink-500'}`}
                        >
                          {p.is_active ? 'Active' : 'Hidden'}
                        </button>
                        {p.is_featured && (
                          <span className="badge w-fit bg-brand-100 text-brand-700">
                            <Star size={11} className="mr-1 fill-brand-500" /> Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openEdit(p)}
                          className="rounded-lg p-2 text-ink-500 transition-colors hover:bg-brand-50 hover:text-brand-700"
                          aria-label="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => setConfirmDelete(p)}
                          className="rounded-lg p-2 text-ink-500 transition-colors hover:bg-red-50 hover:text-red-600"
                          aria-label="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink-900/50 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-2xl animate-slide-up rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-ink-100 px-6 py-4">
              <h2 className="text-lg font-semibold text-ink-900">{editing ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowForm(false)} className="btn-ghost" aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="max-h-[70vh] overflow-y-auto px-6 py-5">
              {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-ink-700">Name *</label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="e.g. Banarasi Royal Gold Saree" required />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-ink-700">Description *</label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="input-field resize-none" placeholder="Describe the saree..." required />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-ink-700">Image URL *</label>
                  <input type="url" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="input-field" placeholder="https://..." required />
                  {form.image_url && (
                    <img src={form.image_url} alt="Preview" className="mt-2 h-32 w-24 rounded-lg object-cover" onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')} />
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink-700">Price (₹) *</label>
                  <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="input-field" required />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink-700">Compare-at Price (₹)</label>
                  <input type="number" min="0" step="0.01" value={form.compare_at_price ?? ''} onChange={(e) => setForm({ ...form, compare_at_price: e.target.value ? Number(e.target.value) : null })} className="input-field" placeholder="Optional original price" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink-700">Category *</label>
                  <input type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field" placeholder="e.g. Silk, Cotton, Banarasi" required />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink-700">Fabric *</label>
                  <input type="text" value={form.fabric} onChange={(e) => setForm({ ...form, fabric: e.target.value })} className="input-field" placeholder="e.g. Silk, Chiffon, Cotton" required />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink-700">Color *</label>
                  <input type="text" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="input-field" placeholder="e.g. Red, Blue" required />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink-700">Stock *</label>
                  <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className="input-field" required />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink-700">Rating (0-5)</label>
                  <input type="number" min="0" max="5" step="0.1" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className="input-field" />
                </div>
                <div className="flex items-center gap-6 sm:col-span-2">
                  <label className="flex items-center gap-2 text-sm text-ink-700">
                    <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="h-4 w-4 accent-brand-600" />
                    Active (visible on store)
                  </label>
                  <label className="flex items-center gap-2 text-sm text-ink-700">
                    <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} className="h-4 w-4 accent-brand-600" />
                    Featured (show on homepage)
                  </label>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3 border-t border-ink-100 pt-4">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Product'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md animate-slide-up rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                <Trash2 size={22} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-ink-900">Delete product?</h3>
                <p className="text-sm text-ink-500">This action cannot be undone.</p>
              </div>
            </div>
            <p className="mt-4 rounded-lg bg-ink-50 px-4 py-3 text-sm text-ink-700">"{confirmDelete.name}" will be permanently removed.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setConfirmDelete(null)} className="btn-secondary">Cancel</button>
              <button onClick={() => handleDelete(confirmDelete)} className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-red-700 active:scale-95">
                <Trash2 size={16} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
