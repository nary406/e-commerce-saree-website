import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/types';
import ProductCard from '@/components/ProductCard';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<string[]>([]);
  const [sort, setSort] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

  const selectedCategory = searchParams.get('category') || '';
  const maxPrice = Number(searchParams.get('maxPrice') || '') || null;

  useEffect(() => {
    (async () => {
      setLoading(true);
      let query = supabase.from('products').select('*').eq('is_active', true);
      if (selectedCategory) query = query.eq('category', selectedCategory);
      if (maxPrice) query = query.lte('price', maxPrice);

      if (sort === 'price-asc') query = query.order('price', { ascending: true });
      else if (sort === 'price-desc') query = query.order('price', { ascending: false });
      else if (sort === 'rating') query = query.order('rating', { ascending: false });
      else query = query.order('created_at', { ascending: false });

      const { data, error } = await query;
      if (!error && data) setProducts(data as Product[]);

      // fetch distinct categories
      const { data: cats } = await supabase
        .from('products')
        .select('category')
        .eq('is_active', true);
      if (cats) {
        setCategories([...new Set(cats.map((c) => c.category))].sort());
      }
      setLoading(false);
    })();
  }, [selectedCategory, maxPrice, sort]);

  const setCategory = (cat: string) => {
    const next = new URLSearchParams(searchParams);
    if (cat) next.set('category', cat);
    else next.delete('category');
    setSearchParams(next);
  };

  const setMaxPrice = (val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set('maxPrice', val);
    else next.delete('maxPrice');
    setSearchParams(next);
  };

  const activeFilterCount = useMemo(
    () => (selectedCategory ? 1 : 0) + (maxPrice ? 1 : 0),
    [selectedCategory, maxPrice],
  );

  return (
    <div className="pt-16">
      {/* Page header */}
      <div className="border-b border-ink-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
            Collection
          </span>
          <h1 className="mt-2 font-serif text-4xl font-bold text-ink-900 sm:text-5xl">
            {selectedCategory ? selectedCategory : 'All Sarees'}
          </h1>
          <p className="mt-2 text-ink-500">
            {loading ? 'Loading...' : `${products.length} saree${products.length === 1 ? '' : 's'} found`}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Sidebar / Filters */}
          <aside
            className={`lg:w-64 lg:flex-shrink-0 ${
              showFilters ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="sticky top-24 space-y-6 rounded-2xl border border-ink-100 bg-white p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-ink-700">
                  Filters
                </h3>
                {activeFilterCount > 0 && (
                  <button
                    onClick={() => {
                      setCategory('');
                      setMaxPrice('');
                    }}
                    className="text-xs text-brand-600 hover:text-brand-700"
                  >
                    Clear all
                  </button>
                )}
              </div>

              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-500">
                  Category
                </h4>
                <div className="space-y-1.5">
                  <button
                    onClick={() => setCategory('')}
                    className={`block w-full rounded-lg px-3 py-1.5 text-left text-sm transition-colors ${
                      !selectedCategory
                        ? 'bg-brand-50 font-medium text-brand-700'
                        : 'text-ink-600 hover:bg-ink-50'
                    }`}
                  >
                    All Categories
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`block w-full rounded-lg px-3 py-1.5 text-left text-sm transition-colors ${
                        selectedCategory === cat
                          ? 'bg-brand-50 font-medium text-brand-700'
                          : 'text-ink-600 hover:bg-ink-50'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-500">
                  Max Price
                </h4>
                <input
                  type="range"
                  min="1000"
                  max="50000"
                  step="1000"
                  value={maxPrice || 50000}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full accent-brand-600"
                />
                <div className="mt-1 flex justify-between text-xs text-ink-500">
                  <span>&#8377;1,000</span>
                  <span className="font-medium text-ink-700">
                    &#8377;{maxPrice ? maxPrice.toLocaleString('en-IN') : '50,000+'}
                  </span>
                </div>
              </div>
            </div>
          </aside>

          {/* Main */}
          <div className="flex-1">
            <div className="mb-6 flex items-center justify-between gap-4">
              <button
                onClick={() => setShowFilters((v) => !v)}
                className="btn-secondary lg:hidden"
              >
                <SlidersHorizontal size={16} />
                Filters
                {activeFilterCount > 0 && (
                  <span className="ml-1 rounded-full bg-brand-700 px-1.5 text-xs text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <div className="flex items-center gap-2">
                <label className="text-sm text-ink-500">Sort:</label>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-800 focus:border-brand-500 focus:outline-none"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {showFilters && (
              <div className="fixed inset-0 z-50 lg:hidden">
                <div className="absolute inset-0 bg-ink-900/40" onClick={() => setShowFilters(false)} />
                <div className="absolute left-0 top-0 h-full w-80 max-w-[85%] animate-slide-in-right bg-white p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-semibold">Filters</h3>
                    <button onClick={() => setShowFilters(false)} aria-label="Close">
                      <X size={20} />
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    <button
                      onClick={() => { setCategory(''); }}
                      className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${!selectedCategory ? 'bg-brand-50 font-medium text-brand-700' : 'text-ink-600'}`}
                    >
                      All Categories
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${selectedCategory === cat ? 'bg-brand-50 font-medium text-brand-700' : 'text-ink-600'}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-ink-200" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-200 py-20 text-center">
                <p className="text-lg font-medium text-ink-700">No sarees found</p>
                <p className="mt-1 text-sm text-ink-500">Try adjusting your filters.</p>
                <button
                  onClick={() => { setCategory(''); setMaxPrice(''); }}
                  className="btn-secondary mt-4"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
