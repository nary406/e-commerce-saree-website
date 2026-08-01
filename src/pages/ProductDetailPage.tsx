import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Star, Truck, ShieldCheck, RefreshCw, Check, Minus, Plus } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import ProductCard from '@/components/ProductCard';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      if (!id) return;
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error || !data) {
        setProduct(null);
        setLoading(false);
        return;
      }
      setProduct(data as Product);

      const { data: rel } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .eq('category', (data as Product).category)
        .neq('id', id)
        .limit(4);
      if (rel) setRelated(rel as Product[]);

      setLoading(false);
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="pt-16">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="aspect-[3/4] animate-pulse rounded-2xl bg-ink-200" />
            <div className="space-y-4">
              <div className="h-8 w-2/3 animate-pulse rounded bg-ink-200" />
              <div className="h-6 w-1/3 animate-pulse rounded bg-ink-200" />
              <div className="h-24 w-full animate-pulse rounded bg-ink-200" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center pt-16 text-center">
        <p className="text-2xl font-semibold text-ink-800">Saree not found</p>
        <p className="mt-2 text-ink-500">The saree you're looking for doesn't exist.</p>
        <button onClick={() => navigate('/shop')} className="btn-primary mt-6">
          Back to Shop
        </button>
      </div>
    );
  }

  const discount = product.compare_at_price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0;

  const handleAdd = () => {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="pt-16">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link to="/shop" className="inline-flex items-center gap-2 text-sm text-ink-500 transition-colors hover:text-brand-700">
          <ArrowLeft size={16} /> Back to Shop
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          {/* Image */}
          <div className="relative overflow-hidden rounded-2xl bg-ink-100 max-w-md w-full mx-auto self-start shadow-sm">
            <img
              src={product.image_url}
              alt={product.name}
              className="aspect-[3/4] w-full max-h-[460px] object-cover object-top rounded-2xl"
            />
            {discount > 0 && (
              <span className="badge absolute left-4 top-4 bg-brand-700 text-white">
                -{discount}% OFF
              </span>
            )}
          </div>

          {/* Details */}
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              {product.category}
            </span>
            <h1 className="mt-2 font-serif text-3xl font-bold text-ink-900 sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-3">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={i < Math.round(product.rating) ? 'fill-brand-500 text-brand-500' : 'text-ink-300'}
                  />
                ))}
              </div>
              <span className="text-sm text-ink-500">{product.rating.toFixed(1)} rating</span>
            </div>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-ink-900">
                &#8377;{product.price.toLocaleString('en-IN')}
              </span>
              {product.compare_at_price && (
                <span className="text-lg text-ink-400 line-through">
                  &#8377;{product.compare_at_price.toLocaleString('en-IN')}
                </span>
              )}
              {discount > 0 && (
                <span className="badge bg-brand-50 text-brand-700">Save {discount}%</span>
              )}
            </div>
            <p className="mt-1 text-xs text-ink-500">Inclusive of all taxes</p>

            <p className="mt-6 leading-relaxed text-ink-700">{product.description}</p>

            <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-ink-100 bg-ink-50 p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Color</p>
                <p className="mt-0.5 text-sm font-medium text-ink-800">{product.color}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Fabric</p>
                <p className="mt-0.5 text-sm font-medium text-ink-800">{product.fabric}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Category</p>
                <p className="mt-0.5 text-sm font-medium text-ink-800">{product.category}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Availability</p>
                <p className={`mt-0.5 text-sm font-medium ${product.stock > 0 ? 'text-green-700' : 'text-red-600'}`}>
                  {product.stock > 0 ? `In stock (${product.stock})` : 'Out of stock'}
                </p>
              </div>
            </div>

            {/* Quantity + Add */}
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <div className="flex items-center rounded-full border border-ink-200">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-11 w-11 items-center justify-center text-ink-600 hover:text-brand-700"
                  aria-label="Decrease quantity"
                >
                  <Minus size={16} />
                </button>
                <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                  className="flex h-11 w-11 items-center justify-center text-ink-600 hover:text-brand-700"
                  aria-label="Increase quantity"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                onClick={handleAdd}
                disabled={product.stock === 0}
                className="btn-primary flex-1 sm:flex-none"
              >
                {added ? <Check size={18} /> : <ShoppingBag size={18} />}
                {added ? 'Added!' : 'Add to Cart'}
              </button>
            </div>

            {/* Trust */}
            <div className="mt-8 space-y-3 border-t border-ink-100 pt-6">
              {[
                { icon: Truck, text: 'Free shipping on orders above ₹5,000' },
                { icon: RefreshCw, text: '7-day easy returns' },
                { icon: ShieldCheck, text: 'Authentic handloom guarantee' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3 text-sm text-ink-600">
                  <Icon size={18} className="text-brand-600" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-20">
            <h2 className="font-serif text-3xl font-bold text-ink-900">You may also like</h2>
            <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
