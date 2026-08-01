import { useEffect, useState } from 'react';
import { Search, X, Mail, Phone, MapPin, ShoppingBag } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Customer, Order } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminLayout';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function getInitials(name: string): string {
  return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
}

const AVATAR_COLORS = [
  'bg-brand-100 text-brand-700',
  'bg-blue-100 text-blue-700',
  'bg-green-100 text-green-700',
  'bg-amber-100 text-amber-700',
  'bg-purple-100 text-purple-700',
  'bg-pink-100 text-pink-700',
];

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Customer | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);

  const loadCustomers = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('customers').select('*, orders(*)').order('created_at', { ascending: false });
    if (error) {
      console.error(error);
    } else {
      const processed = (data || []).map((c: any) => ({
        ...c,
        total_orders: c.orders?.length || Number(c.total_orders || 0),
        total_spent: c.orders ? c.orders.reduce((sum: number, o: any) => sum + Number(o.total_amount), 0) : Number(c.total_spent || 0)
      }));
      setCustomers(processed as Customer[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const openCustomer = async (c: Customer) => {
    setSelected(c);
    const { data } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('customer_id', c.id)
      .order('created_at', { ascending: false });
    if (data) setCustomerOrders(data as Order[]);
  };

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      (c.city || '').toLowerCase().includes(search.toLowerCase()),
  );

  const totalLifetimeValue = customers.reduce((sum, c) => sum + Number(c.total_spent), 0);
  const avgOrderValue = customers.length > 0 ? totalLifetimeValue / customers.length : 0;

  return (
    <>
      <AdminPageHeader title="Customers" subtitle="People" />

      {/* Stats */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Customers', value: customers.length, icon: ShoppingBag, color: 'text-brand-700 bg-brand-100' },
          { label: 'Lifetime Value', value: `₹${totalLifetimeValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, icon: ShoppingBag, color: 'text-green-700 bg-green-100' },
          { label: 'Avg per Customer', value: `₹${avgOrderValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, icon: ShoppingBag, color: 'text-blue-700 bg-blue-100' },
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
            placeholder="Search by name, email, or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Table */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-ink-100 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink-100 bg-ink-50 text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Location</th>
                <th className="px-4 py-3 font-semibold">Orders</th>
                <th className="px-4 py-3 font-semibold">Total Spent</th>
                <th className="px-4 py-3 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-ink-400">Loading customers...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-ink-400">No customers found.</td>
                </tr>
              ) : (
                filtered.map((c, idx) => (
                  <tr
                    key={c.id}
                    className="cursor-pointer transition-colors hover:bg-ink-50"
                    onClick={() => openCustomer(c)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-semibold ${AVATAR_COLORS[idx % AVATAR_COLORS.length]}`}>
                          {getInitials(c.name)}
                        </div>
                        <div>
                          <p className="font-medium text-ink-900">{c.name}</p>
                          <p className="text-xs text-ink-500">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-600">
                      {c.city ? `${c.city}, ${c.state}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-ink-600">{c.total_orders}</td>
                    <td className="px-4 py-3 font-medium text-ink-900">₹{Number(c.total_spent).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-ink-500">{formatDate(c.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer detail drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink-900/50 backdrop-blur-sm">
          <div className="h-full w-full max-w-lg animate-slide-in-right overflow-y-auto bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-ink-100 bg-white px-5 py-4">
              <h2 className="text-lg font-semibold text-ink-900">Customer Details</h2>
              <button onClick={() => setSelected(null)} className="btn-ghost" aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div className="px-5 py-5">
              {/* Profile */}
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-xl font-bold text-brand-700">
                  {getInitials(selected.name)}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-ink-900">{selected.name}</h3>
                  <p className="text-sm text-ink-500">Customer since {formatDate(selected.created_at)}</p>
                </div>
              </div>

              {/* Contact info */}
              <div className="mt-5 space-y-2">
                <div className="flex items-center gap-3 text-sm text-ink-600">
                  <Mail size={16} className="text-ink-400" />
                  {selected.email}
                </div>
                {selected.phone && (
                  <div className="flex items-center gap-3 text-sm text-ink-600">
                    <Phone size={16} className="text-ink-400" />
                    {selected.phone}
                  </div>
                )}
                {selected.city && (
                  <div className="flex items-center gap-3 text-sm text-ink-600">
                    <MapPin size={16} className="text-ink-400" />
                    {selected.city}, {selected.state}
                  </div>
                )}
              </div>

              {/* Summary */}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-ink-100 bg-ink-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">Total Orders</p>
                  <p className="mt-1 text-2xl font-bold text-ink-900">{customerOrders.length}</p>
                </div>
                <div className="rounded-xl border border-ink-100 bg-ink-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">Total Spent</p>
                  <p className="mt-1 text-2xl font-bold text-ink-900">
                    ₹{customerOrders.reduce((sum, o) => sum + Number(o.total_amount), 0).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {/* Order history */}
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-ink-900">Order History</h3>
                {customerOrders.length === 0 ? (
                  <p className="mt-2 text-sm text-ink-500">No orders yet.</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {customerOrders.map((o) => (
                      <li key={o.id} className="rounded-xl border border-ink-100 p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-ink-900">{o.order_number}</p>
                            <p className="text-xs text-ink-500">{formatDate(o.created_at)}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-ink-900">₹{Number(o.total_amount).toLocaleString('en-IN')}</p>
                            <span className={`badge mt-0.5 ${
                              o.status === 'delivered' ? 'bg-green-100 text-green-700' :
                              o.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                              o.status === 'shipped' ? 'bg-purple-100 text-purple-700' :
                              o.status === 'processing' ? 'bg-blue-100 text-blue-700' :
                              'bg-amber-100 text-amber-700'
                            }`}>{o.status}</span>
                          </div>
                        </div>
                        {(o.order_items || []).length > 0 && (
                          <div className="mt-2 border-t border-ink-50 pt-2">
                            <p className="text-xs text-ink-500">
                              {(o.order_items || []).map((i) => i.product_name).join(', ')}
                            </p>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
