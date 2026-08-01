import { Link } from 'react-router-dom';
import { ShoppingBag, Star } from 'lucide-react';
import type { Product } from '@/types';
import { useCart } from '@/context/CartContext';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const { addItem } = useCart();
  const discount = product.compare_at_price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0;

  return (
    <div className="card group overflow-hidden hover:shadow-xl">
      <Link to={`/product/${product.id}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-ink-100">
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {discount > 0 && (
            <span className="badge absolute left-3 top-3 bg-brand-700 text-white">
              -{discount}%
            </span>
          )}
          {!product.is_active && (
            <span className="badge absolute right-3 top-3 bg-ink-800 text-white">
              Inactive
            </span>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/60">
              <span className="rounded-full bg-ink-900 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white">
                Out of stock
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] sm:text-xs font-medium uppercase tracking-wider text-brand-600">
            {product.category}
          </span>
          <div className="flex items-center gap-1 text-[10px] sm:text-xs text-ink-500">
            <Star size={12} className="fill-brand-500 text-brand-500 sm:w-[13px] sm:h-[13px]" />
            <span>{product.rating.toFixed(1)}</span>
          </div>
        </div>

        <Link to={`/product/${product.id}`}>
          <h3 className="mt-1 line-clamp-1 text-sm sm:text-base md:text-lg font-medium text-ink-900 transition-colors group-hover:text-brand-700">
            {product.name}
          </h3>
        </Link>
        <p className="mt-0.5 line-clamp-1 text-[11px] sm:text-xs text-ink-500">{product.color} &middot; {product.fabric}</p>

        <div className="mt-2.5 sm:mt-3 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1 flex-wrap min-w-0">
            <span className="text-sm sm:text-base md:text-lg font-semibold text-ink-900">
              &#8377;{product.price.toLocaleString('en-IN')}
            </span>
            {product.compare_at_price && (
              <span className="text-[11px] sm:text-sm text-ink-400 line-through">
                &#8377;{product.compare_at_price.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          <button
            onClick={() => addItem(product)}
            disabled={product.stock === 0 || !product.is_active}
            className="inline-flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white transition-all hover:bg-brand-800 active:scale-90 disabled:cursor-not-allowed disabled:bg-ink-300"
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingBag className="w-4 h-4 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
