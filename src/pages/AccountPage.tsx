import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { ShoppingBag, MapPin, Phone, User, LogOut, Package, RefreshCw, ChevronRight } from 'lucide-react';

interface OrderItem {
  id: string;
  product_name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  order_number: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total_amount: number;
  items_count: number;
  shipping_address: string;
  created_at: string;
  order_items: OrderItem[];
}

export default function AccountPage() {
  const [user, setUser] = useState<any>(null);
  const [customer, setCustomer] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [updateMsg, setUpdateMsg] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate('/auth?redirect=/account');
      } else {
        setUser(session.user);
        loadCustomerData(session.user.email!);
      }
    });
  }, [navigate]);

  const loadCustomerData = async (email: string) => {
    try {
      // 1. Fetch customer details
      const { data: customerData, error: custError } = await supabase
        .from('customers')
        .select('*')
        .eq('email', email.toLowerCase())
        .maybeSingle();

      if (custError) throw custError;

      if (customerData) {
        setCustomer(customerData);
        setPhone(customerData.phone || '');
        setCity(customerData.city || '');
        setState(customerData.state || '');

        // 2. Fetch orders and order_items
        const { data: ordersData, error: ordersError } = await supabase
          .from('orders')
          .select('*, order_items(*)')
          .eq('customer_id', customerData.id)
          .order('created_at', { ascending: false });

        if (ordersError) throw ordersError;
        setOrders(ordersData || []);
      }
    } catch (err: any) {
      console.error('Error loading account data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    setUpdateMsg('');

    try {
      const { error } = await supabase
        .from('customers')
        .update({
          phone: phone.trim(),
          city: city.trim(),
          state: state.trim()
        })
        .eq('id', customer.id);

      if (error) throw error;
      setUpdateMsg('Profile updated successfully!');
      setTimeout(() => setUpdateMsg(''), 3000);
    } catch (err: any) {
      setUpdateMsg('Failed to update profile: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <RefreshCw className="animate-spin text-brand-700" size={32} />
        <p className="text-sm font-medium text-ink-500">Loading your profile details...</p>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-amber-50 text-amber-700 border-amber-200',
      processing: 'bg-blue-50 text-blue-700 border-blue-200',
      shipped: 'bg-purple-50 text-purple-700 border-purple-200',
      delivered: 'bg-green-50 text-green-700 border-green-200',
      cancelled: 'bg-red-50 text-red-700 border-red-200',
    };
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${styles[status] || 'bg-ink-100'}`}>
        {status}
      </span>
    );
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-ink-100 pb-6 mb-8 gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink-900">My Account</h1>
          <p className="text-sm text-ink-500 mt-1">Hello, {customer?.name || user?.email}</p>
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 border border-ink-200 hover:bg-ink-50 text-ink-700 text-sm px-4 py-2 rounded-xl transition-all font-semibold"
        >
          <LogOut size={16} /> Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Info Form */}
        <div className="bg-white border border-ink-100 rounded-3xl p-6 shadow-sm self-start">
          <div className="flex items-center gap-2.5 border-b border-ink-100 pb-4 mb-5">
            <User className="text-brand-700" size={20} />
            <h2 className="text-lg font-semibold text-ink-900">Profile Details</h2>
          </div>
          
          {updateMsg && (
            <div className={`p-3 text-xs rounded-xl border mb-4 ${
              updateMsg.includes('successfully') 
                ? 'bg-green-50 border-green-200 text-green-700' 
                : 'bg-red-50 border-red-200 text-red-700'
            }`}>
              {updateMsg}
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-ink-600 block mb-1">Full Name</label>
              <input
                type="text"
                disabled
                value={customer?.name || ''}
                className="w-full bg-ink-50 border border-ink-200 text-ink-500 text-sm rounded-xl px-3.5 py-2 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-600 block mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={customer?.email || ''}
                className="w-full bg-ink-50 border border-ink-200 text-ink-500 text-sm rounded-xl px-3.5 py-2 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-600 block mb-1">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" size={15} />
                <input
                  type="tel"
                  placeholder="e.g. +91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-ink-200 text-sm rounded-xl pl-10 pr-3.5 py-2 focus:outline-none focus:border-brand-600 transition-colors"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-ink-600 block mb-1">City</label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" size={15} />
                  <input
                    type="text"
                    placeholder="e.g. Guntur"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full border border-ink-200 text-sm rounded-xl pl-10 pr-3.5 py-2 focus:outline-none focus:border-brand-600 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-ink-600 block mb-1">State</label>
                <input
                  type="text"
                  placeholder="e.g. AP"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full border border-ink-200 text-sm rounded-xl px-3.5 py-2 focus:outline-none focus:border-brand-600 transition-colors"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={updating}
              className="w-full bg-brand-700 hover:bg-brand-800 text-white font-semibold py-2.5 rounded-xl transition-all shadow-[0_4px_15px_rgba(110,20,40,0.15)] disabled:opacity-50"
            >
              {updating ? 'Saving...' : 'Update Profile'}
            </button>
          </form>
        </div>

        {/* Order History */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2.5 border-b border-ink-100 pb-4 mb-5">
            <ShoppingBag className="text-brand-700" size={20} />
            <h2 className="text-lg font-semibold text-ink-900">Order History</h2>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white border border-ink-100 rounded-3xl p-8 text-center flex flex-col items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-ink-50 flex items-center justify-center text-ink-400 mb-3">
                <Package size={24} />
              </div>
              <p className="text-sm font-semibold text-ink-700">No orders placed yet</p>
              <p className="text-xs text-ink-500 mt-1">Ready to find your first saree?</p>
              <button
                onClick={() => navigate('/shop')}
                className="btn-primary text-xs py-2 px-5 rounded-full mt-4"
              >
                Go to Shop
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-white border border-ink-100 rounded-3xl p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex flex-wrap justify-between items-center border-b border-ink-50 pb-3 mb-4 gap-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-ink-900">Order #{order.order_number}</span>
                      <span className="text-xs text-ink-400 mt-0.5">
                        Placed on {new Date(order.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </span>
                    </div>
                    {getStatusBadge(order.status)}
                  </div>

                  <div className="space-y-2 mb-4">
                    {order.order_items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center text-sm">
                        <div className="flex items-center gap-2 text-ink-700">
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-ink-100 text-ink-800">x{item.quantity}</span>
                          <span>{item.product_name}</span>
                        </div>
                        <span className="font-semibold text-ink-950">&#8377;{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-ink-50 pt-3 flex flex-wrap justify-between items-center gap-2">
                    <div className="flex flex-col">
                      <span className="text-xs text-ink-400">Total Paid</span>
                      <span className="text-base font-bold text-brand-800">&#8377;{order.total_amount.toLocaleString('en-IN')}</span>
                    </div>
                    {order.shipping_address && (
                      <span className="text-xs text-ink-500 max-w-[280px] text-right truncate">
                        Deliver to: {order.shipping_address}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
