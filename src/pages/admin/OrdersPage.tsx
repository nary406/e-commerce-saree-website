import { useEffect, useState } from 'react';
import { Search, X, Eye, ChevronRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Order, OrderStatus } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminLayout';

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const ALL_STATUSES: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selected, setSelected] = useState<Order | null>(null);
  const [updating, setUpdating] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*, customer:customers(*)')
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Error loading orders:', error);
    } else {
      setOrders(data as Order[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrderDetail = async (orderId: string) => {
    const { data, error } = await supabase
      .from('orders')
      .select('*, customer:customers(*), order_items(*)')
      .eq('id', orderId)
      .maybeSingle();
    if (error) console.error('Error loading order detail:', error);
    if (data) setSelected(data as Order);
  };

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    setUpdating(true);
    await supabase.from('orders').update({ status }).eq('id', orderId);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    if (selected?.id === orderId) setSelected({ ...selected, status });
    setUpdating(false);
  };

  const filtered = orders.filter((o) => {
    const matchesSearch =
      o.order_number.toLowerCase().includes(search.toLowerCase()) ||
      o.customer?.name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusCounts = ALL_STATUSES.map((s) => ({
    status: s,
    count: orders.filter((o) => o.status === s).length,
  }));

  return (
    <>
      <AdminPageHeader title="Orders" subtitle="Sales" />

      {/* Status filter tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          onClick={() => setStatusFilter('all')}
          className={`badge cursor-pointer px-4 py-1.5 ${statusFilter === 'all' ? 'bg-ink-900 text-white' : 'bg-white text-ink-600 border border-ink-200'}`}
        >
          All ({orders.length})
        </button>
        {statusCounts.map(({ status, count }) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`badge cursor-pointer px-4 py-1.5 capitalize ${statusFilter === status ? STATUS_STYLES[status] : 'bg-white text-ink-600 border border-ink-200'}`}
          >
            {status} ({count})
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="mt-4 flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            placeholder="Search by order number or customer..."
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
                <th className="px-4 py-3 font-semibold">Order #</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Items</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-ink-400">Loading orders...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-ink-400">No orders found.</td>
                </tr>
              ) : (
                filtered.map((o) => (
                  <tr
                    key={o.id}
                    className="cursor-pointer transition-colors hover:bg-ink-50"
                    onClick={() => loadOrderDetail(o.id)}
                  >
                    <td className="px-4 py-3 font-medium text-ink-900">{o.order_number}</td>
                    <td className="px-4 py-3 text-ink-600">{o.customer?.name || '—'}</td>
                    <td className="px-4 py-3 text-ink-500">{formatDate(o.created_at)}</td>
                    <td className="px-4 py-3 text-ink-600">{o.items_count}</td>
                    <td className="px-4 py-3 font-medium text-ink-900">₹{Number(o.total_amount).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${STATUS_STYLES[o.status]}`}>{o.status}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button className="inline-flex items-center justify-center rounded-lg p-2 text-ink-400 hover:bg-brand-50 hover:text-brand-700" aria-label="View order">
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order detail drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink-900/50 backdrop-blur-sm">
          <div className="h-full w-full max-w-lg animate-slide-in-right overflow-y-auto bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-ink-100 bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-ink-900">{selected.order_number}</h2>
                <p className="text-sm text-ink-500">{formatDate(selected.created_at)}</p>
              </div>
              <button onClick={() => setSelected(null)} className="btn-ghost" aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div className="px-5 py-5">
              {/* Status update */}
              <div className="rounded-xl border border-ink-100 bg-ink-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">Order Status</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {ALL_STATUSES.map((s) => (
                    <button
                      key={s}
                      onClick={() => updateStatus(selected.id, s)}
                      disabled={updating}
                      className={`badge cursor-pointer px-4 py-1.5 capitalize transition-all ${
                        selected.status === s ? STATUS_STYLES[s] : 'bg-white text-ink-500 border border-ink-200 hover:border-ink-300'
                      } ${updating ? 'opacity-50' : ''}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Customer info */}
              {selected.customer && (
                <div className="mt-5">
                  <h3 className="text-sm font-semibold text-ink-900">Customer</h3>
                  <div className="mt-2 rounded-xl border border-ink-100 p-4">
                    <p className="font-medium text-ink-900">{selected.customer.name}</p>
                    <p className="text-sm text-ink-500">{selected.customer.email}</p>
                    {selected.customer.phone && <p className="text-sm text-ink-500">{selected.customer.phone}</p>}
                    {selected.customer.city && (
                      <p className="mt-1 text-sm text-ink-500">{selected.customer.city}, {selected.customer.state}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Shipping address */}
              {selected.shipping_address && (
                <div className="mt-5">
                  <h3 className="text-sm font-semibold text-ink-900">Shipping Address</h3>
                  <div className="mt-2 rounded-xl border border-ink-100 p-4">
                    <p className="text-sm text-ink-600">{selected.shipping_address}</p>
                  </div>
                </div>
              )}

              {/* Order items */}
              <div className="mt-5">
                <h3 className="text-sm font-semibold text-ink-900">Items ({selected.items_count})</h3>
                <ul className="mt-2 space-y-3">
                  {(selected.order_items || []).map((item) => (
                    <li key={item.id} className="flex items-center justify-between rounded-xl border border-ink-100 p-3">
                      <div>
                        <p className="text-sm font-medium text-ink-900">{item.product_name}</p>
                        <p className="text-xs text-ink-500">Qty: {item.quantity} &middot; ₹{Number(item.price).toLocaleString('en-IN')} each</p>
                      </div>
                      <p className="text-sm font-semibold text-ink-900">
                        ₹{(Number(item.price) * item.quantity).toLocaleString('en-IN')}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Total */}
              <div className="mt-5 border-t border-ink-100 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-ink-500">Order Total</span>
                  <span className="text-xl font-bold text-ink-900">₹{Number(selected.total_amount).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
