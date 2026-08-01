import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Sparkles, Calendar, Truck, ArrowRight, RefreshCw, BadgeCheck } from 'lucide-react';

interface OrderItem {
  id: string;
  product_name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  order_number: string;
  total_amount: number;
  shipping_address: string;
  created_at: string;
  order_items: OrderItem[];
}

export default function OrderSuccessPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderNumber) {
      loadOrderDetails(orderNumber);
    }
  }, [orderNumber]);

  const loadOrderDetails = async (num: string) => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('order_number', num)
        .maybeSingle();

      if (error) throw error;
      setOrder(data);
    } catch (err: any) {
      console.error('Error fetching success order details:', err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <RefreshCw className="animate-spin text-brand-700" size={32} />
        <p className="text-sm font-medium text-ink-500">Retrieving your order summary invoice...</p>
      </div>
    );
  }

  // Generate an estimated delivery date (e.g. 5 days from placement)
  const estDate = new Date();
  estDate.setDate(estDate.getDate() + 5);
  const estDeliveryStr = estDate.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <main className="min-h-[85vh] bg-ink-50/40 py-16 px-4">
      <div className="mx-auto max-w-2xl bg-white border border-ink-100 rounded-3xl p-6 sm:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.03)] text-center">
        
        {/* Banner Badge */}
        <div className="inline-flex items-center justify-center p-3 rounded-full bg-green-50 border border-green-200 text-green-600 mb-6">
          <BadgeCheck size={36} className="animate-bounce" />
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink-900 tracking-tight">
          Thank you for your order!
        </h1>
        <p className="text-sm text-ink-500 mt-2 max-w-md mx-auto">
          Your payment has been successfully authorized, and your items are now locked and being prepared.
        </p>

        {order ? (
          <>
            {/* Order Card Info */}
            <div className="bg-ink-50/60 border border-ink-100 rounded-2xl p-5 my-8 text-left space-y-4">
              <div className="flex justify-between items-center border-b border-ink-100 pb-3">
                <div>
                  <span className="text-xs text-ink-400 font-bold block uppercase tracking-wider">Order Number</span>
                  <span className="text-sm font-bold text-ink-950">#{order.order_number}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-ink-400 font-bold block uppercase tracking-wider">Placed Date</span>
                  <span className="text-xs text-ink-700">
                    {new Date(order.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </span>
                </div>
              </div>

              {/* Items list */}
              <div className="space-y-2 pb-3 border-b border-ink-100">
                {order.order_items.map((item) => (
                  <div key={item.id} className="flex justify-between text-xs sm:text-sm">
                    <span className="text-ink-700">
                      {item.product_name} <span className="text-ink-400 font-semibold pl-1.5">x{item.quantity}</span>
                    </span>
                    <span className="font-semibold text-ink-950">&#8377;{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center text-sm font-bold text-ink-950">
                <span>Total Amount Paid</span>
                <span className="text-brand-800">&#8377;{order.total_amount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Estimates Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 text-left">
              <div className="border border-ink-100 rounded-2xl p-4 flex gap-3 bg-white">
                <Calendar className="text-brand-700 mt-0.5 flex-shrink-0" size={18} />
                <div>
                  <span className="text-[10px] font-bold text-ink-400 uppercase tracking-wide">Estimated Delivery</span>
                  <span className="text-xs font-semibold text-ink-800 block mt-0.5">{estDeliveryStr}</span>
                </div>
              </div>
              <div className="border border-ink-100 rounded-2xl p-4 flex gap-3 bg-white">
                <Truck className="text-brand-700 mt-0.5 flex-shrink-0" size={18} />
                <div>
                  <span className="text-[10px] font-bold text-ink-400 uppercase tracking-wide">Shipping Location</span>
                  <span className="text-xs font-semibold text-ink-800 block mt-0.5 truncate max-w-[200px]" title={order.shipping_address}>
                    {order.shipping_address}
                  </span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="p-6 text-sm text-ink-400">Unable to retrieve detailed order summary invoice.</div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/account"
            className="bg-brand-700 hover:bg-brand-800 text-white font-semibold py-3 px-8 rounded-xl transition-all shadow-[0_4px_15px_rgba(110,20,40,0.15)] flex items-center justify-center gap-2 text-sm"
          >
            Track in My Account <ArrowRight size={15} />
          </Link>
          <Link
            to="/shop"
            className="border border-ink-200 hover:bg-ink-50 text-ink-700 font-semibold py-3 px-8 rounded-xl transition-all text-sm block"
          >
            Continue Shopping
          </Link>
        </div>

        {/* Dispatch notification simulation alert */}
        <div className="mt-8 pt-6 border-t border-ink-100 flex items-center justify-center gap-2">
          <Sparkles className="text-amber-400 animate-pulse" size={15} />
          <span className="text-xs text-ink-400 font-medium">A shipment tracking notification has been logged to your console.</span>
        </div>
      </div>
    </main>
  );
}
