import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ShoppingCart,
  Users,
  TrendingUp,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Truck,
  AlertCircle,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Order, Product, Customer } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminLayout';

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [{ data: orderData }, { data: prodData }, { data: custData }] = await Promise.all([
        supabase.from('orders').select('*, customer:customers(*)').order('created_at', { ascending: false }).limit(6),
        supabase.from('products').select('*'),
        supabase.from('customers').select('*'),
      ]);
      if (orderData) setOrders(orderData as Order[]);
      if (prodData) setProducts(prodData as Product[]);
      if (custData) setCustomers(custData as Customer[]);
      setLoading(false);
    })();
  }, []);

  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total_amount), 0);
  const allOrdersCount = orders.length;
  const avgOrderValue = allOrdersCount > 0 ? totalRevenue / allOrdersCount : 0;
  const lowStock = products.filter((p) => p.stock <= 5);

  const stats = [
    {
      label: 'Total Revenue',
      value: `₹${totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
      icon: TrendingUp,
      color: 'text-green-700 bg-green-100',
      change: '+12.5%',
    },
    {
      label: 'Total Orders',
      value: allOrdersCount,
      icon: ShoppingCart,
      color: 'text-blue-700 bg-blue-100',
      change: '+8.2%',
    },
    {
      label: 'Total Customers',
      value: customers.length,
      icon: Users,
      color: 'text-brand-700 bg-brand-100',
      change: '+5.1%',
    },
    {
      label: 'Avg Order Value',
      value: `₹${avgOrderValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
      icon: Package,
      color: 'text-ink-700 bg-ink-100',
      change: '+3.4%',
    },
  ];

  const statusBreakdown = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => ({
    status: s,
    count: orders.filter((o) => o.status === s).length,
  }));

  return (
    <>
      <AdminPageHeader title="Dashboard" subtitle="Overview" />

      {/* Stat cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color, change }) => (
          <div key={label} className="card p-5">
            <div className="flex items-start justify-between">
              <div className={`flex h-11 w-11 items-center justify-center rounded-full ${color}`}>
                <Icon size={20} />
              </div>
              <span className="inline-flex items-center gap-0.5 text-xs font-medium text-green-600">
                <ArrowUpRight size={12} /> {change}
              </span>
            </div>
            <p className="mt-4 text-2xl font-bold text-ink-900">{value}</p>
            <p className="text-sm text-ink-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent orders */}
        <div className="lg:col-span-2">
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
              <h2 className="font-semibold text-ink-900">Recent Orders</h2>
              <Link to="/admin/orders" className="text-sm font-medium text-brand-600 hover:text-brand-700">
                View all
              </Link>
            </div>
            {loading ? (
              <div className="px-5 py-12 text-center text-ink-400">Loading...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-ink-50 text-xs uppercase tracking-wider text-ink-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Order</th>
                      <th className="px-5 py-3 font-semibold">Customer</th>
                      <th className="px-5 py-3 font-semibold">Total</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-50">
                    {orders.map((o) => (
                      <tr key={o.id} className="hover:bg-ink-50">
                        <td className="px-5 py-3 font-medium text-ink-900">{o.order_number}</td>
                        <td className="px-5 py-3 text-ink-600">{o.customer?.name || '—'}</td>
                        <td className="px-5 py-3 font-medium text-ink-900">
                          ₹{Number(o.total_amount).toLocaleString('en-IN')}
                        </td>
                        <td className="px-5 py-3">
                          <span className={`badge ${STATUS_STYLES[o.status] || 'bg-ink-100 text-ink-600'}`}>
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Status breakdown */}
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="font-semibold text-ink-900">Order Status</h2>
            <div className="mt-4 space-y-3">
              {statusBreakdown.map(({ status, count }) => {
                const pct = allOrdersCount > 0 ? (count / allOrdersCount) * 100 : 0;
                const icons: Record<string, typeof Clock> = {
                  pending: Clock,
                  processing: AlertCircle,
                  shipped: Truck,
                  delivered: CheckCircle2,
                  cancelled: AlertCircle,
                };
                const Icon = icons[status] || Clock;
                return (
                  <div key={status}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 capitalize text-ink-600">
                        <Icon size={14} /> {status}
                      </span>
                      <span className="font-medium text-ink-900">{count}</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink-100">
                      <div
                        className="h-full rounded-full bg-brand-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Low stock alert */}
          <div className="card p-5">
            <h2 className="font-semibold text-ink-900">Low Stock Alert</h2>
            {lowStock.length === 0 ? (
              <p className="mt-3 text-sm text-ink-500">All products well stocked.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {lowStock.slice(0, 5).map((p) => (
                  <li key={p.id} className="flex items-center justify-between text-sm">
                    <span className="line-clamp-1 text-ink-700">{p.name}</span>
                    <span className={`font-medium ${p.stock === 0 ? 'text-red-600' : 'text-amber-600'}`}>
                      {p.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/admin/products" className="mt-3 inline-block text-sm font-medium text-brand-600 hover:text-brand-700">
              Manage products
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
