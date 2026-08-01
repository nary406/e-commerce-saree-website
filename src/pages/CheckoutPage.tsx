import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { supabase } from '@/lib/supabase';
import { ShieldCheck, ArrowLeft, CreditCard, Sparkles, AlertCircle, MapPin, RefreshCw } from 'lucide-react';

interface ShippingEstimate {
  cost: number;
  region: string;
}

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  // Form inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  
  // States
  const [shipping, setShipping] = useState<ShippingEstimate>({ cost: 100, region: 'National Standard' });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  // Payment portal simulation modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [payMethod, setPayMethod] = useState<'card' | 'upi'>('card');
  const [cardNo, setCardNo] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (items.length === 0) {
      navigate('/shop');
      return;
    }

    // Auto-fill logged-in customer data
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        setEmail(session.user.email || '');
        supabase
          .from('customers')
          .select('*')
          .eq('email', session.user.email?.toLowerCase())
          .maybeSingle()
          .then(({ data }) => {
            if (data) {
              setName(data.name || '');
              setPhone(data.phone || '');
              setCity(data.city || '');
              setState(data.state || '');
            }
          });
      }
    });
  }, [items, navigate]);

  // Shipping calculator based on Pin Code
  useEffect(() => {
    if (pincode.length < 2) {
      setShipping({ cost: 100, region: 'National Standard' });
      return;
    }

    if (totalPrice >= 5000) {
      setShipping({ cost: 0, region: 'Free Shipping (Orders > ₹5,000)' });
      return;
    }

    const prefix = pincode.substring(0, 2);
    const code = parseInt(prefix, 10);

    if (code >= 11 && code <= 28) {
      setShipping({ cost: 60, region: 'North India Zone' });
    } else if (code >= 30 && code <= 49) {
      setShipping({ cost: 80, region: 'West/Central India Zone' });
    } else if (code >= 50 && code <= 69) {
      setShipping({ cost: 50, region: 'South India Zone' });
    } else if (code >= 70 && code <= 85) {
      setShipping({ cost: 120, region: 'East/North-East India Zone' });
    } else {
      setShipping({ cost: 100, region: 'National Standard' });
    }
  }, [pincode, totalPrice]);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Basic Validations
    if (!name.trim()) return setErrorMsg('Name is required');
    if (!email.trim() || !email.includes('@')) return setErrorMsg('A valid email is required');
    if (!phone.trim() || phone.length < 10) return setErrorMsg('Please enter a valid phone number');
    if (!address.trim()) return setErrorMsg('Shipping address is required');
    if (!city.trim()) return setErrorMsg('City is required');
    if (!state.trim()) return setErrorMsg('State is required');
    if (!pincode.trim() || pincode.length < 6) return setErrorMsg('Please enter a valid 6-digit Indian PIN code');

    // Trigger Payment Simulation Modal
    setShowPaymentModal(true);
  };

  const executeOrderSubmission = async () => {
    setPaying(true);
    setErrorMsg(null);

    try {
      // 1. Fetch current stock and verify availability
      for (const item of items) {
        const { data: prodData, error: prodErr } = await supabase
          .from('products')
          .select('stock, name')
          .eq('id', item.product.id)
          .single();

        if (prodErr || !prodData) {
          throw new Error(`Failed to verify stock for ${item.product.name}`);
        }

        if (prodData.stock < item.quantity) {
          throw new Error(`Sorry, "${prodData.name}" only has ${prodData.stock} items left in stock.`);
        }
      }

      // 2. Insert or update customer details in the custom database table
      let customerId = '';
      const { data: existingCustomer, error: findCustErr } = await supabase
        .from('customers')
        .select('id')
        .eq('email', email.toLowerCase())
        .maybeSingle();

      if (findCustErr) throw findCustErr;

      if (existingCustomer) {
        customerId = existingCustomer.id;
        // update customer location info
        await supabase
          .from('customers')
          .update({
            name: name.trim(),
            phone: phone.trim(),
            city: city.trim(),
            state: state.trim()
          })
          .eq('id', customerId);
      } else {
        const { data: newCust, error: createCustErr } = await supabase
          .from('customers')
          .insert({
            name: name.trim(),
            email: email.toLowerCase(),
            phone: phone.trim(),
            city: city.trim(),
            state: state.trim()
          })
          .select('id')
          .single();

        if (createCustErr) throw createCustErr;
        customerId = newCust.id;
      }

      // 3. Insert order record
      const orderNumber = `ND-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
      const shippingAddress = `${address.trim()}, ${city.trim()}, ${state.trim()} - ${pincode.trim()}`;
      const totalAmount = totalPrice + shipping.cost;

      const { data: newOrder, error: orderErr } = await supabase
        .from('orders')
        .insert({
          customer_id: customerId,
          order_number: orderNumber,
          status: 'pending',
          total_amount: totalAmount,
          items_count: items.reduce((acc, curr) => acc + curr.quantity, 0),
          shipping_address: shippingAddress
        })
        .select('id')
        .single();

      if (orderErr || !newOrder) throw orderErr;

      // 4. Insert order items & decrement products inventory quantities
      for (const item of items) {
        // Insert item record
        const { error: itemErr } = await supabase
          .from('order_items')
          .insert({
            order_id: newOrder.id,
            product_id: item.product.id,
            product_name: item.product.name,
            quantity: item.quantity,
            price: item.product.price
          });

        if (itemErr) throw itemErr;

        // Decrement product stock
        const { data: currentProduct } = await supabase
          .from('products')
          .select('stock')
          .eq('id', item.product.id)
          .single();
          
        const newStock = Math.max(0, (currentProduct?.stock || 0) - item.quantity);
        await supabase
          .from('products')
          .update({ stock: newStock })
          .eq('id', item.product.id);
      }

      // Update customer aggregate metrics in DB
      const { data: allCustOrders } = await supabase
        .from('orders')
        .select('total_amount')
        .eq('customer_id', customerId);

      if (allCustOrders) {
        const totalOrdCount = allCustOrders.length;
        const totalSpentSum = allCustOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
        await supabase
          .from('customers')
          .update({
            total_orders: totalOrdCount,
            total_spent: totalSpentSum
          })
          .eq('id', customerId);
      }

      // 5. Trigger dispatch communications mock logger
      console.log(`%c[Twilio SMS Sent to ${phone}] Your order ${orderNumber} has been placed successfully!`, 'color: #3b82f6; font-weight: bold;');
      console.log(`%c[SendGrid Email Sent to ${email}] Order confirmation & invoice receipt for ${orderNumber} generated.`, 'color: #10b981; font-weight: bold;');

      // Success Redirect
      clearCart();
      setShowPaymentModal(false);
      navigate(`/order-success/${orderNumber}`);
    } catch (err: any) {
      setShowPaymentModal(false);
      setErrorMsg(err.message || 'An error occurred during payment processing. Please try again.');
    } finally {
      setPaying(false);
    }
  };

  const handlePaySimulate = (e: React.FormEvent) => {
    e.preventDefault();
    if (payMethod === 'card') {
      if (!cardNo || !cardExpiry || !cardCvv) return alert('Please enter card inputs');
    } else {
      if (!upiId || !upiId.includes('@')) return alert('Please enter a valid UPI ID (e.g. user@ybl)');
    }
    executeOrderSubmission();
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 mb-8">
        <button onClick={() => navigate(-1)} className="btn-ghost p-2 rounded-full">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink-900">Secure Checkout</h1>
          <p className="text-xs text-ink-500 mt-0.5">Please provide your details below</p>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
          <AlertCircle size={20} className="flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Checkout Shipping Form */}
        <form onSubmit={handleCheckoutSubmit} className="lg:col-span-3 bg-white border border-ink-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <h2 className="text-lg font-semibold text-ink-900 border-b border-ink-50 pb-3">Delivery Information</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="name" className="text-xs font-semibold text-ink-700">Full Name</label>
              <input
                id="name"
                type="text"
                required
                placeholder="Narendra Vemula"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-ink-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-600 transition-colors"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="email" className="text-xs font-semibold text-ink-700">Email Address</label>
              <input
                id="email"
                type="email"
                required
                placeholder="vemulanarendra0228@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-ink-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-600 transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="phone" className="text-xs font-semibold text-ink-700">Phone Number</label>
              <input
                id="phone"
                type="tel"
                required
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-ink-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-600 transition-colors"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="pin" className="text-xs font-semibold text-ink-700">PIN Code (6 digits)</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={16} />
                <input
                  id="pin"
                  type="text"
                  required
                  placeholder="e.g. 522001"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').substring(0, 6))}
                  className="w-full border border-ink-200 text-sm rounded-xl pl-9 pr-3.5 py-2.5 focus:outline-none focus:border-brand-600 transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="addr" className="text-xs font-semibold text-ink-700">Shipping Address</label>
            <input
              id="addr"
              type="text"
              required
              placeholder="Flat, House no., Building, Apartment, Street"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full border border-ink-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-600 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="city" className="text-xs font-semibold text-ink-700">City / Town</label>
              <input
                id="city"
                type="text"
                required
                placeholder="Guntur"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full border border-ink-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-600 transition-colors"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="state" className="text-xs font-semibold text-ink-700">State</label>
              <input
                id="state"
                type="text"
                required
                placeholder="Andhra Pradesh"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full border border-ink-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-600 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-brand-700 hover:bg-brand-800 text-white font-semibold py-3.5 rounded-xl transition-all shadow-[0_4px_20px_rgba(110,20,40,0.15)] flex items-center justify-center gap-2 mt-2"
          >
            Continue to Payment
          </button>
        </form>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-ink-100 rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-ink-900 border-b border-ink-50 pb-3 mb-4">Order Summary</h2>
            
            <ul className="divide-y divide-ink-100 max-h-60 overflow-y-auto mb-4 pr-1">
              {items.map((item) => (
                <li key={item.product.id} className="py-3 flex gap-3">
                  <img
                    src={item.product.image_url}
                    alt={item.product.name}
                    className="h-16 w-12 rounded object-cover flex-shrink-0"
                  />
                  <div className="flex-1 flex flex-col justify-center min-w-0">
                    <h3 className="text-xs font-semibold text-ink-900 truncate">{item.product.name}</h3>
                    <p className="text-[10px] text-ink-500 mt-0.5">{item.product.color} &middot; x{item.quantity}</p>
                  </div>
                  <span className="text-xs font-bold text-ink-950 flex items-center">
                    &#8377;{(item.product.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </li>
              ))}
            </ul>

            <div className="border-t border-ink-100 pt-4 space-y-2.5 text-sm text-ink-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-ink-900">&#8377;{totalPrice.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span>Shipping Cost</span>
                  <span className="text-[10px] text-brand-700 font-medium">{shipping.region}</span>
                </div>
                <span className="font-semibold text-ink-900">
                  {shipping.cost === 0 ? 'Free' : `\u20B9${shipping.cost}`}
                </span>
              </div>
              <div className="border-t border-ink-100 pt-3 flex justify-between text-base font-bold text-ink-900">
                <span>Total Amount</span>
                <span className="text-brand-800">&#8377;{(totalPrice + shipping.cost).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="bg-ink-50 border border-ink-200 rounded-3xl p-5 flex items-start gap-3">
            <ShieldCheck className="text-brand-700 mt-0.5 flex-shrink-0" size={18} />
            <div className="text-[11px] text-ink-600 leading-relaxed">
              <span className="font-semibold block text-ink-800 mb-0.5">Secure Transaction Guarantee</span>
              All purchases are processed with premium encryption standards. Stock availability is verified and reserved instantly upon checkout authorization.
            </div>
          </div>
        </div>
      </div>

      {/* Simulated Payment Portal Modal (Razorpay / Stripe theme) */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* backdrop */}
          <div className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm" onClick={() => setShowPaymentModal(false)} />
          
          <div className="bg-white rounded-3xl w-full max-w-md border border-ink-100 shadow-[0_30px_70px_rgba(0,0,0,0.15)] overflow-hidden relative z-10 animate-scale-up">
            {/* Header */}
            <div className="bg-ink-900 text-white py-6 px-6 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-brand-950/20 to-amber-500/10" />
              <div className="relative z-10 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <CreditCard size={18} className="text-amber-300 animate-pulse" />
                  <span className="text-xs uppercase tracking-widest text-ink-300 font-bold">NAVDHURGA SECUREPAY</span>
                </div>
                <span className="text-xs font-bold text-amber-200">&#8377;{(totalPrice + shipping.cost).toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Selector */}
            <div className="flex border-b border-ink-100">
              <button
                type="button"
                onClick={() => setPayMethod('card')}
                className={`flex-1 py-3 text-xs font-bold border-b-2 uppercase tracking-wider ${
                  payMethod === 'card' ? 'border-brand-700 text-brand-800' : 'border-transparent text-ink-500'
                }`}
              >
                Cards
              </button>
              <button
                type="button"
                onClick={() => setPayMethod('upi')}
                className={`flex-1 py-3 text-xs font-bold border-b-2 uppercase tracking-wider ${
                  payMethod === 'upi' ? 'border-brand-700 text-brand-800' : 'border-transparent text-ink-500'
                }`}
              >
                UPI ID
              </button>
            </div>

            {/* Inputs */}
            <form onSubmit={handlePaySimulate} className="p-6 space-y-4">
              {payMethod === 'card' ? (
                <>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-ink-600 uppercase">Card Number</label>
                    <input
                      type="text"
                      required
                      placeholder="4111 2222 3333 4444"
                      value={cardNo}
                      onChange={(e) => setCardNo(e.target.value.replace(/\D/g, '').substring(0, 16))}
                      className="w-full border border-ink-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-600"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-ink-600 uppercase">Expiry Date</label>
                      <input
                        type="text"
                        required
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value.substring(0, 5))}
                        className="w-full border border-ink-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-ink-600 uppercase">CVV</label>
                      <input
                        type="password"
                        required
                        placeholder="•••"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').substring(0, 3))}
                        className="w-full border border-ink-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-600"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-ink-600 uppercase">Virtual Payment Address (VPA)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. narendra@upi"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full border border-ink-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-600"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={paying}
                className="w-full bg-brand-700 hover:bg-brand-800 text-white font-semibold py-3 rounded-xl transition-all shadow-[0_4px_15px_rgba(110,20,40,0.15)] flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
              >
                {paying ? (
                  <>
                    <RefreshCw className="animate-spin" size={16} /> Processing Payment...
                  </>
                ) : (
                  <>
                    <Sparkles size={16} className="text-amber-300" /> Authorize & Pay &#8377;{(totalPrice + shipping.cost).toLocaleString('en-IN')}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="w-full btn-ghost text-ink-500 text-xs text-center block mt-2 hover:underline"
              >
                Cancel & Edit Shipping Details
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
