import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Truck, ShieldCheck, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/types';
import ProductCard from '@/components/ProductCard';

const CATEGORIES = [
  { name: 'Silk', image: 'https://images.pexels.com/photos/27575104/pexels-photo-27575104.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { name: 'Banarasi', image: 'https://images.pexels.com/photos/5447529/pexels-photo-5447529.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { name: 'Kanjivaram', image: 'https://images.pexels.com/photos/34621854/pexels-photo-34621854.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { name: 'Cotton', image: 'https://images.pexels.com/photos/28943474/pexels-photo-28943474.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { name: 'Bridal', image: 'https://images.pexels.com/photos/28943676/pexels-photo-28943676.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { name: 'Party Wear', image: 'https://images.pexels.com/photos/35108809/pexels-photo-35108809.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
];

interface HeroSlide {
  desktopImage: string;
  mobileImage: string;
  tagline: string;
  title: string;
  subtitle: string;
  category: string;
  bulletColor: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    desktopImage: '/images/purple-saree-desktop.png',
    mobileImage: '/images/purple-saree-mobile.jpg',
    tagline: 'UTPALA DESIGNS',
    title: 'Festive',
    subtitle: 'V I B E S',
    category: 'Silk',
    bulletColor: 'text-purple-400'
  },
  {
    desktopImage: '/images/teal-saree-desktop.png',
    mobileImage: '/images/teal-saree-mobile.jpg',
    tagline: 'UTPALA DESIGNS',
    title: 'Majestic',
    subtitle: 'H E R I T A G E',
    category: 'Bridal',
    bulletColor: 'text-teal-400'
  },
  {
    desktopImage: '/images/blue-saree-desktop.jpg',
    mobileImage: '/images/blue-saree-mobile.jpg',
    tagline: 'UTPALA DESIGNS',
    title: 'Royal',
    subtitle: 'E L E G A N C E',
    category: 'Kanjivaram',
    bulletColor: 'text-cyan-400'
  }
];

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(8);
      if (!error && data) setFeatured(data as Product[]);
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      handleNext();
    }, 6000);
    return () => clearInterval(timer);
  }, [currentSlide, isPaused]);

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  return (
    <div className="pt-16">
      {/* Hero Slider */}
      <section 
        className="relative min-h-[80vh] md:min-h-[85vh] overflow-hidden bg-ink-950" 
        aria-label="Hero Slider"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === currentSlide;
          
          return (
            <div
              key={idx}
              className={`absolute inset-0 flex items-center transition-all duration-1000 ease-in-out ${
                isActive ? 'opacity-100 z-10 scale-100' : 'opacity-0 z-0 pointer-events-none scale-105'
              }`}
            >
              {/* Responsive Background Image (Desktop & Mobile) */}
              <div className="absolute inset-0">
                {slide.mobileImage || slide.desktopImage ? (
                  <picture className="w-full h-full">
                    {slide.mobileImage ? (
                      <source media="(max-width: 767px)" srcSet={slide.mobileImage} />
                    ) : (
                      // transparent 1x1 fallback for blank mobile slide
                      <source media="(max-width: 767px)" srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" />
                    )}
                    <img 
                      src={slide.desktopImage} 
                      alt={slide.title} 
                      className="w-full h-full object-cover object-center animate-fade-in" 
                    />
                  </picture>
                ) : null}
                
                {/* Fallback solid background for blank mobile slides */}
                {!slide.mobileImage && (
                  <div className="absolute inset-0 md:hidden bg-ink-950" />
                )}

                {/* Overlays removed to keep background image completely clean & visible. */}
              </div>

              {/* Content Container (Text and buttons) */}
              <div className="relative mx-auto w-full max-w-7xl px-6 sm:px-8 lg:px-12 z-20 flex flex-col justify-between md:justify-center min-h-[80vh] md:min-h-[85vh] py-16 md:py-0">
                
                {/* Top Text Area (Aligns top on mobile, center on desktop) */}
                <div className="flex flex-col items-center md:items-start text-center md:text-left max-w-xl md:max-w-2xl mt-4 md:mt-0">
                  {/* Tagline: Warm Gold */}
                  <span 
                    className="text-xs sm:text-sm md:text-base font-sans font-bold tracking-[0.45em] text-amber-300 uppercase block mb-3 sm:mb-4"
                    style={{ textShadow: '0 2px 10px rgba(0,0,0,0.95), 0 4px 20px rgba(0,0,0,0.85)' }}
                  >
                    {slide.tagline}
                  </span>

                  {/* Title: Soft Cream & Royal Purple/Teal accent bullet */}
                  <h1 
                    className="font-serif text-6xl sm:text-7xl md:text-8xl lg:text-9xl text-[#fdf8f4] leading-none select-none tracking-tight font-medium flex flex-col items-center md:items-start"
                    style={{ textShadow: '0 4px 15px rgba(0,0,0,0.95), 0 8px 30px rgba(0,0,0,0.85)' }}
                  >
                    <span className="flex items-center gap-2 sm:gap-4">
                      <span className={`${slide.bulletColor} text-3xl sm:text-5xl md:text-7xl select-none animate-pulse`}>•</span>
                      {slide.title}
                    </span>
                    <span className="font-sans text-[11px] sm:text-sm md:text-base font-bold tracking-[0.6em] sm:tracking-[0.85em] text-amber-200 uppercase mt-4 sm:mt-6 pl-2 sm:pl-3">
                      {slide.subtitle}
                    </span>
                  </h1>
                </div>

                {/* Bottom Button Area (Aligns bottom and side-by-side on mobile, left-aligned on desktop) */}
                <div className="flex flex-row gap-3 sm:gap-4 justify-center md:justify-start w-full md:w-auto mb-4 md:mb-0 md:mt-12">
                  <Link 
                    to={`/shop?category=${encodeURIComponent(slide.category)}`} 
                    className="bg-purple-950/90 hover:bg-purple-900 text-amber-200 border border-amber-300/40 hover:scale-105 font-semibold text-xs sm:text-sm px-5 sm:px-8 py-2.5 rounded-full transition-all flex items-center gap-2 shadow-[0_4px_25px_rgba(0,0,0,0.65)] whitespace-nowrap"
                  >
                    Shop Collection <ArrowRight size={14} className="text-amber-300" />
                  </Link>
                  <a 
                    href="#categories" 
                    className="bg-white/15 text-white border border-white/35 hover:bg-white/25 text-xs sm:text-sm px-5 sm:px-8 py-2.5 rounded-full backdrop-blur-sm transition-all hover:scale-105 shadow-[0_4px_20px_rgba(0,0,0,0.45)] whitespace-nowrap"
                  >
                    Explore Categories
                  </a>
                </div>

              </div>
            </div>
          );
        })}

        {/* Navigation Arrows (Desktop Only) */}
        <button
          onClick={handlePrev}
          className="absolute left-6 top-1/2 z-30 -translate-y-1/2 rounded-full bg-black/40 p-2.5 text-white backdrop-blur-sm transition-all hover:bg-black/60 active:scale-95 hidden md:flex items-center justify-center border border-white/10"
          aria-label="Previous Slide"
        >
          <ChevronLeft size={24} />
        </button>
        <button
          onClick={handleNext}
          className="absolute right-6 top-1/2 z-30 -translate-y-1/2 rounded-full bg-black/40 p-2.5 text-white backdrop-blur-sm transition-all hover:bg-black/60 active:scale-95 hidden md:flex items-center justify-center border border-white/10"
          aria-label="Next Slide"
        >
          <ChevronRight size={24} />
        </button>

        {/* Pagination Dots (Desktop Only) */}
        <div className="absolute bottom-6 left-1/2 z-30 flex -translate-x-1/2 gap-2.5 hidden md:flex">
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === currentSlide ? 'bg-amber-300 w-6' : 'bg-white/40 w-2 hover:bg-white/60'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </section>


      {/* Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
            Browse by
          </span>
          <h2 className="mt-2 font-serif text-4xl font-bold text-ink-900">Categories</h2>
          <p className="mt-2 text-ink-500">Find the perfect saree for every occasion.</p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-xl"
            >
              <img
                src={cat.image}
                alt={cat.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3 text-center">
                <h3 className="text-sm font-semibold text-white">{cat.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section id="featured" className="bg-ink-100/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                New Arrivals
              </span>
              <h2 className="mt-2 font-serif text-4xl font-bold text-ink-900">Featured Sarees</h2>
            </div>
            <Link to="/shop" className="hidden btn-ghost text-brand-700 sm:inline-flex">
              View all <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-ink-200" />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          <div className="mt-10 text-center sm:hidden">
            <Link to="/shop" className="btn-secondary">
              View all <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="border-t border-b border-ink-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            { icon: Truck, title: 'Free Shipping', desc: 'On all orders above ₹5,000' },
            { icon: ShieldCheck, title: 'Authentic Weaves', desc: 'Guaranteed handloom quality' },
            { icon: RefreshCw, title: 'Easy Returns', desc: '7-day hassle-free returns' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <Icon size={22} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-ink-900">{title}</h3>
                <p className="text-xs text-ink-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
