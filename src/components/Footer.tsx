import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-ink-200 bg-ink-900 text-ink-100">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4">
          <div className="md:col-span-1">
            <h3 className="text-2xl font-bold text-white">Navdhurga Sarees</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-300">
              Handpicked sarees from across India, woven by master artisans and
              delivered with care to your doorstep.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-ink-400">
              Shop
            </h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/shop" className="text-ink-200 hover:text-white transition-colors">All Sarees</Link></li>
              <li><a href="/#categories" className="text-ink-200 hover:text-white transition-colors">Categories</a></li>
              <li><a href="/#featured" className="text-ink-200 hover:text-white transition-colors">Featured</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-ink-400">
              Company
            </h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li><a href="#" className="text-ink-200 hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="text-ink-200 hover:text-white transition-colors">Contact</a></li>
              <li><Link to="/admin" className="text-ink-200 hover:text-white transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-ink-400">
              Newsletter
            </h4>
            <p className="mt-4 text-sm text-ink-300">
              Get notified about new arrivals and exclusive offers.
            </p>
            <form className="mt-4 flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Your email"
                className="w-full rounded-lg border border-ink-700 bg-ink-800 px-4 py-2.5 text-sm text-white placeholder-ink-400 focus:border-brand-500 focus:outline-none"
              />
              <button className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2.5 text-white transition-colors hover:bg-brand-500" aria-label="Subscribe">
                <ArrowRight size={18} />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-ink-800 pt-8 text-sm text-ink-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Navdhurga Sarees. All rights reserved.</p>
          <p>Crafted with care in India.</p>
        </div>
      </div>
    </footer>
  );
}
