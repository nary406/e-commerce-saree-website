import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQuantity, removeItem, totalItems, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={() => setIsOpen(false)}
      />

      {/* Drawer */}
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} className="text-brand-700" />
            <h2 className="text-lg font-semibold text-ink-900">
              Your Cart {totalItems > 0 && <span className="text-ink-400">({totalItems})</span>}
            </h2>
          </div>
          <button onClick={() => setIsOpen(false)} className="btn-ghost" aria-label="Close cart">
            <X size={20} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-ink-100">
              <ShoppingBag size={32} className="text-ink-400" />
            </div>
            <p className="mt-4 text-lg font-medium text-ink-700">Your cart is empty</p>
            <p className="mt-1 text-sm text-ink-500">
              Explore our collection of beautiful sarees.
            </p>
            <button onClick={() => setIsOpen(false)} className="btn-primary mt-6">
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <ul className="space-y-4">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="flex gap-3">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="h-24 w-20 flex-shrink-0 rounded-lg object-cover"
                    />
                    <div className="flex flex-1 flex-col">
                      <div className="flex justify-between gap-2">
                        <h3 className="line-clamp-2 text-sm font-medium text-ink-900">{product.name}</h3>
                        <button
                          onClick={() => removeItem(product.id)}
                          className="text-ink-400 transition-colors hover:text-red-600"
                          aria-label="Remove item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-500">{product.color} &middot; {product.fabric}</p>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="flex items-center rounded-full border border-ink-200">
                          <button
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            className="flex h-8 w-8 items-center justify-center text-ink-600 hover:text-brand-700"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-8 text-center text-sm font-medium">{quantity}</span>
                          <button
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            className="flex h-8 w-8 items-center justify-center text-ink-600 hover:text-brand-700"
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-ink-900">
                          &#8377;{(product.price * quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-ink-100 px-5 py-4">
              <div className="flex items-center justify-between text-sm text-ink-600">
                <span>Subtotal</span>
                <span className="text-lg font-semibold text-ink-900">
                  &#8377;{totalPrice.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-500">
                Shipping &amp; taxes calculated at checkout.
              </p>
              <button 
                onClick={() => {
                  setIsOpen(false);
                  navigate('/checkout');
                }}
                className="btn-primary mt-4 w-full"
              >
                Proceed to Checkout
              </button>
              <button
                onClick={clearCart}
                className="btn-ghost mt-2 w-full text-ink-500 hover:text-red-600"
              >
                Clear cart
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
