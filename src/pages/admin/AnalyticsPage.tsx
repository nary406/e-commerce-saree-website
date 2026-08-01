import { useEffect, useState } from 'react';
import { TrendingUp, Package, ShoppingCart, Users, Award } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Order, Product, Customer } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminLayout';

export default function AnalyticsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [{ data: orderData }, { data: prodData }, { data: custData }] = await Promise.all([
        supabase.from('orders').select('*, order_items(*)'),
        supabase.from('products').select('*'),
        supabase.from('customers').select('*'),
      ]);
      if (orderData) setOrders(orderData as Order[]);
      if (prodData) setProducts(prodData as Product[]);
      if (custData) setCustomers(custData as Customer[]);
      setLoading(false);
    })();
  }, []);

  const validOrders = orders.filter((o) => o.status !== 'cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
  const totalOrders = validOrders.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const totalUnitsSold = validOrders.reduce((sum, o) => sum + o.items_count, 0);

  // Revenue by category
  const categoryRevenue: Record<string, number> = {};
  const productMap: Record<string, Product> = {};
  products.forEach((p) => (productMap[p.id] = p));
  validOrders.forEach((o) => {
    (o.order_items || []).forEach((item) => {
      if (item.product_id && productMap[item.product_id]) {
        const cat = productMap[item.product_id].category;
        categoryRevenue[cat] = (categoryRevenue[cat] || 0) + Number(item.price) * item.quantity;
      } else {
        // fallback: use product name if product missing
        categoryRevenue['Other'] = (categoryRevenue['Other'] || 0) + Number(item.price) * item.quantity;
      }
    });
  });
  const categoryData = Object.entries(categoryRevenue)
    .map(([category, revenue]) => ({ category, revenue }))
    .sort((a, b) => b.revenue - a.revenue);
  const maxCategoryRevenue = Math.max(...categoryData.map((d) => d.revenue), 1);

  // Top products by revenue
  const productRevenue: Record<string, { name: string; revenue: number; units: number }> = {};
  validOrders.forEach((o) => {
    (o.order_items || []).forEach((item) => {
      const key = item.product_name;
      if (!productRevenue[key]) productRevenue[key] = { name: item.product_name, revenue: 0, units: 0 };
      productRevenue[key].revenue += Number(item.price) * item.quantity;
      productRevenue[key].units += item.quantity;
    });
  });
  const topProducts = Object.values(productRevenue)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);
  const maxProductRevenue = Math.max(...topProducts.map((p) => p.revenue), 1);

  // Revenue by status
  const statusRevenue: Record<string, number> = {};
  orders.forEach((o) => {
    statusRevenue[o.status] = (statusRevenue[o.status] || 0) + Number(o.total_amount);
  });

  // Customers by state
  const stateCount: Record<string, number> = {};
  customers.forEach((c) => {
    const state = c.state || 'Unknown';
    stateCount[state] = (stateCount[state] || 0) + 1;
  });
  const stateData = Object.entries(stateCount)
    .map(([state, count]) => ({ state, count }))
    .sort((a, b) => b.count - a.count);

  // Daily revenue (last 7 days from data)
  const dailyRevenue: Record<string, number> = {};
  validOrders.forEach((o) => {
    const date = new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    dailyRevenue[date] = (dailyRevenue[date] || 0) + Number(o.total_amount);
  });
  const dailyData = Object.entries(dailyRevenue).slice(-7);
  const maxDailyRevenue = Math.max(...dailyData.map((d) => d[1]), 1);

  const stats = [
    { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, icon: TrendingUp, color: 'text-green-700 bg-green-100' },
    { label: 'Total Orders', value: totalOrders, icon: ShoppingCart, color: 'text-blue-700 bg-blue-100' },
    { label: 'Units Sold', value: totalUnitsSold, icon: Package, color: 'text-brand-700 bg-brand-100' },
    { label: 'Avg Order Value', value: `₹${avgOrderValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, icon: Users, color: 'text-purple-700 bg-purple-100' },
  ];

  if (loading) {
    return (
      <>
        <AdminPageHeader title="Analytics" subtitle="Insights" />
        <div className="mt-6 text-center text-ink-400">Loading analytics...</div>
      </>
    );
  }

  return (
    <>
      <AdminPageHeader title="Analytics" subtitle="Insights" />

      {/* Stat cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <div className={`flex h-11 w-11 items-center justify-center rounded-full ${color}`}>
              <Icon size={20} />
            </div>
            <p className="mt-4 text-2xl font-bold text-ink-900">{value}</p>
            <p className="text-sm text-ink-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Revenue by category */}
        <div className="card p-5">
          <h2 className="font-semibold text-ink-900">Revenue by Category</h2>
          <div className="mt-4 space-y-3">
            {categoryData.map(({ category, revenue }) => (
              <div key={category}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-ink-600">{category}</span>
                  <span className="font-medium text-ink-900">₹{revenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ink-100">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-all duration-500"
                    style={{ width: `${(revenue / maxCategoryRevenue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top products */}
        <div className="card p-5">
          <h2 className="font-semibold text-ink-900">Top Products by Revenue</h2>
          <div className="mt-4 space-y-3">
            {topProducts.map((p, idx) => (
              <div key={p.name} className="flex items-center gap-3">
                <span className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  idx === 0 ? 'bg-amber-100 text-amber-700' :
                  idx === 1 ? 'bg-ink-200 text-ink-700' :
                  idx === 2 ? 'bg-orange-100 text-orange-700' :
                  'bg-ink-100 text-ink-500'
                }`}>
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="line-clamp-1 text-ink-700">{p.name}</span>
                    <span className="ml-2 flex-shrink-0 font-medium text-ink-900">₹{p.revenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-ink-100">
                    <div
                      className="h-full rounded-full bg-blue-500 transition-all duration-500"
                      style={{ width: `${(p.revenue / maxProductRevenue) * 100}%` }}
                    />
                  </div>
                  <p className="mt-0.5 text-xs text-ink-400">{p.units} sold</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Daily revenue trend */}
        <div className="card p-5">
          <h2 className="font-semibold text-ink-900">Revenue Trend</h2>
          <div className="mt-6 flex h-48 items-end justify-between gap-2">
            {dailyData.map(([date, revenue]) => (
              <div key={date} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-brand-600 to-brand-400 transition-all duration-500 hover:from-brand-700 hover:to-brand-500"
                    style={{ height: `${(revenue / maxDailyRevenue) * 100}%`, minHeight: '4px' }}
                    title={`₹${revenue.toLocaleString('en-IN')}`}
                  />
                </div>
                <span className="text-[10px] text-ink-400">{date}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Customers by state */}
        <div className="card p-5">
          <h2 className="font-semibold text-ink-900">Customers by State</h2>
          <div className="mt-4 space-y-3">
            {stateData.map(({ state, count }) => {
              const maxCount = Math.max(...stateData.map((s) => s.count), 1);
              return (
                <div key={state}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-600">{state}</span>
                    <span className="font-medium text-ink-900">{count} {count === 1 ? 'customer' : 'customers'}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ink-100">
                    <div
                      className="h-full rounded-full bg-purple-500 transition-all duration-500"
                      style={{ width: `${(count / maxCount) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Best performer highlight */}
      {topProducts.length > 0 && (
        <div className="mt-6 card overflow-hidden bg-gradient-to-br from-brand-700 to-brand-900 p-6 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
              <Award size={24} />
            </div>
            <div>
              <p className="text-sm text-brand-100">Best Performing Product</p>
              <h3 className="text-xl font-bold">{topProducts[0].name}</h3>
              <p className="text-sm text-brand-200">
                ₹{topProducts[0].revenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })} revenue &middot; {topProducts[0].units} units sold
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
