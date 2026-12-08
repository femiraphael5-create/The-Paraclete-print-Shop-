import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Menu as MenuIcon, 
  X, 
  ArrowRight,
  Search
} from 'lucide-react';
import { FloatingPictureFrame } from './FloatingPictureFrame';
import { BrandLogo } from './BrandLogo';
import { ProductVisual } from './ProductVisual';
import { Product, SiteSettings } from '../types';

interface HeaderProps {
  currentRoute: string;
  navigate: (route: string) => void;
  onOpenQuoteModal: () => void;
  settings?: SiteSettings;
  products?: Product[];
}

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  navigate,
  onOpenQuoteModal,
  settings,
  products = [],
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  const navLinks = [
    { label: 'Home', route: '/' },
    { label: 'About Us', route: '/about' },
    { label: 'Menu', route: '/menu' },
    { label: 'Contact', route: '/contact' },
  ];

  // Real-time filtering by product name or description
  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];
    return products.filter((p) => {
      if (!p.is_active) return false;
      const matchesName = p.name.toLowerCase().includes(query);
      const matchesShortDesc = (p.short_description || '').toLowerCase().includes(query);
      const matchesDesc = (p.description || '').toLowerCase().includes(query);
      return matchesName || matchesShortDesc || matchesDesc;
    });
  }, [products, searchQuery]);

  // Close desktop search popover on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (desktopSearchRef.current && !desktopSearchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Reset keyboard highlight whenever query changes
  useEffect(() => {
    setHighlightedIndex(-1);
  }, [searchQuery]);

  const handleNavClick = (route: string) => {
    navigate(route);
    setMobileMenuOpen(false);
    setIsSearchOpen(false);
  };

  const handleSelectProduct = (product: Product) => {
    setIsSearchOpen(false);
    setMobileMenuOpen(false);
    setSearchQuery('');
    navigate(`/product/${encodeURIComponent(product.slug)}`);
  };

  const handleViewAllResults = () => {
    const trimmed = searchQuery.trim();
    setIsSearchOpen(false);
    setMobileMenuOpen(false);
    if (trimmed) {
      navigate(`/menu?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/menu');
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsSearchOpen(false);
      return;
    }
    const visibleResults = filteredProducts.slice(0, 6);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (visibleResults.length > 0) {
        setIsSearchOpen(true);
        setHighlightedIndex((prev) => (prev + 1) % visibleResults.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (visibleResults.length > 0) {
        setHighlightedIndex((prev) => (prev <= 0 ? visibleResults.length - 1 : prev - 1));
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightedIndex >= 0 && visibleResults[highlightedIndex]) {
        handleSelectProduct(visibleResults[highlightedIndex]);
      } else if (searchQuery.trim()) {
        handleViewAllResults();
      }
    }
  };

  const handleFrameClick = () => {
    const frameProduct = products.find(
      (p) =>
        p.is_active &&
        (p.slug === 'personalized-picture-frame' ||
          p.category_id === 'cat-frames' ||
          p.name.toLowerCase().includes('frame'))
    );
    if (frameProduct) {
      handleNavClick(`/product/${encodeURIComponent(frameProduct.slug)}`);
    } else {
      handleNavClick('/product/personalized-picture-frame');
    }
  };

  const visibleDesktopResults = filteredProducts.slice(0, 6);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200 transition-all">
      {/* Top Bar Contract: Logo + Frame, Nav Links, Real-Time Search & CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-24 sm:h-28 flex items-center justify-between gap-3 sm:gap-4 lg:gap-6">
        
        {/* Zone 1: Official Logo + Hovering Picture Frame */}
        <div className="flex items-center gap-2.5 sm:gap-4 lg:gap-5 shrink-0">
          <button
            onClick={() => handleNavClick('/')}
            className="flex items-center focus:outline-none transition-transform hover:scale-[1.02]"
            aria-label="The Paraclete Print Shop Int'l Home"
          >
            <BrandLogo 
              size="md" 
              customLogoUrl={settings?.custom_logo_url}
              altText={settings?.custom_logo_alt || "The Paraclete Print Shop Int'l Logo"}
            />
          </button>

          {/* Hovering Picture Frame with customizable photo & text (floats up and down without clipping) */}
          <div className="flex items-center pt-2">
            <FloatingPictureFrame
              size="header"
              onClick={handleFrameClick}
              showBadge={true}
              customImageUrl={settings?.hovering_frame_image_url}
              title={settings?.hovering_frame_title || 'Family Portrait'}
              subtitle={settings?.hovering_frame_subtitle || 'Museum Glass Finish'}
              plaqueText={settings?.hovering_frame_plaque || 'The Paraclete Print'}
              badgeText={settings?.hovering_frame_badge || 'Frames'}
            />
          </div>
        </div>

        {/* Zone 2: 4 nav links, single-line text with subtle hover effect */}
        <nav className="hidden lg:flex items-center gap-6 xl:gap-7 text-sm font-medium text-neutral-700">
          {navLinks.map((link) => {
            const isActive = currentRoute === link.route || (link.route === '/menu' && currentRoute.startsWith('/menu'));
            return (
              <button
                key={link.route}
                onClick={() => handleNavClick(link.route)}
                className={`transition-colors whitespace-nowrap shrink-0 relative py-1 focus:outline-none ${
                  isActive
                    ? 'text-[#D71920] font-semibold'
                    : 'text-neutral-700 hover:text-[#D71920]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D71920] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Real-Time Product Search Bar + Primary CTA + Mobile Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Desktop / Tablet Real-Time Search Bar */}
          <div ref={desktopSearchRef} className="relative hidden md:block w-48 lg:w-56 xl:w-64">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => {
                if (searchQuery.trim()) setIsSearchOpen(true);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search products..."
              aria-label="Search printing products by name or description"
              className="w-full pl-9 pr-8 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D71920]/30 focus:border-[#D71920] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setIsSearchOpen(false);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Real-Time Dropdown Results */}
            {isSearchOpen && searchQuery.trim().length > 0 && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl border border-neutral-200 shadow-2xl overflow-hidden z-50">
                <div className="px-3.5 py-2 bg-neutral-50 border-b border-neutral-100 flex items-center justify-between text-[11px]">
                  <span className="font-mono uppercase tracking-wider text-neutral-500 font-semibold">
                    {filteredProducts.length}{' '}
                    {filteredProducts.length === 1 ? 'product' : 'products'} found
                  </span>
                  <span className="text-neutral-400">Live Search</span>
                </div>

                {visibleDesktopResults.length > 0 ? (
                  <>
                    <ul className="max-h-80 overflow-y-auto divide-y divide-neutral-100">
                      {visibleDesktopResults.map((product, index) => (
                        <li key={product.id}>
                          <button
                            type="button"
                            onClick={() => handleSelectProduct(product)}
                            onMouseEnter={() => setHighlightedIndex(index)}
                            className={`w-full px-3.5 py-2.5 flex items-center gap-3 text-left transition-colors ${
                              highlightedIndex === index ? 'bg-red-50/70' : 'hover:bg-neutral-50'
                            }`}
                          >
                            <div className="w-12 h-10 rounded-md overflow-hidden border border-neutral-200 shrink-0 bg-neutral-100">
                              <ProductVisual
                                imageKey={product.image_path}
                                name={product.name}
                                aspect="4:3"
                                className="w-full h-full"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-neutral-900 truncate">
                                {product.name}
                              </p>
                              <p className="text-[11px] text-neutral-500 line-clamp-1">
                                {product.short_description || product.description}
                              </p>
                            </div>
                            <span className="text-xs font-bold font-mono text-[#D71920] shrink-0">
                              ₦{product.price.toLocaleString()}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>

                    <div className="p-2 bg-neutral-50 border-t border-neutral-100">
                      <button
                        type="button"
                        onClick={handleViewAllResults}
                        className="w-full py-2 px-3 text-xs font-semibold text-[#D71920] hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                      >
                        <span>
                          View all {filteredProducts.length} matching{' '}
                          {filteredProducts.length === 1 ? 'product' : 'products'} in Catalogue
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="px-4 py-6 text-center space-y-2">
                    <p className="text-xs font-semibold text-neutral-800">
                      No products matching &ldquo;{searchQuery.trim()}&rdquo;
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      Try another keyword like banners, flyers, frames, or cards.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleNavClick('/menu')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#D71920] hover:underline pt-1"
                    >
                      <span>Browse full catalogue</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            onClick={onOpenQuoteModal}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#D71920] hover:bg-[#b8141a] rounded-lg shadow-sm transition-all whitespace-nowrap shrink-0 active:scale-95"
          >
            <span>Get a Quote</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* Mobile quick search icon */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(true);
              setTimeout(() => mobileSearchInputRef.current?.focus(), 60);
            }}
            className="md:hidden p-2 rounded-lg text-neutral-700 hover:bg-neutral-100 focus:outline-none"
            aria-label="Search Products"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Mobile / Tablet hamburger toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-neutral-700 hover:bg-neutral-100 focus:outline-none"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer Menu with Real-Time Product Search */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-neutral-200 bg-white px-4 pt-3 pb-6 space-y-3 shadow-lg">
          {/* Mobile Search Input */}
          <div className="md:hidden space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={mobileSearchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search products by name or description..."
                aria-label="Search products"
                className="w-full pl-9 pr-8 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D71920]/30 focus:border-[#D71920]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear mobile search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {searchQuery.trim().length > 0 && (
              <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 overflow-hidden">
                {filteredProducts.length > 0 ? (
                  <>
                    <ul className="max-h-56 overflow-y-auto divide-y divide-neutral-200/70 bg-white">
                      {filteredProducts.slice(0, 5).map((product) => (
                        <li key={product.id}>
                          <button
                            type="button"
                            onClick={() => handleSelectProduct(product)}
                            className="w-full px-3 py-2.5 flex items-center gap-3 text-left hover:bg-neutral-50"
                          >
                            <div className="w-10 h-8 rounded overflow-hidden border border-neutral-200 shrink-0">
                              <ProductVisual
                                imageKey={product.image_path}
                                name={product.name}
                                aspect="4:3"
                                className="w-full h-full"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-neutral-900 truncate">
                                {product.name}
                              </p>
                              <p className="text-[11px] text-neutral-500 line-clamp-1">
                                {product.short_description || product.description}
                              </p>
                            </div>
                            <span className="text-xs font-bold font-mono text-[#D71920] shrink-0">
                              ₦{product.price.toLocaleString()}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={handleViewAllResults}
                      className="w-full py-2 px-3 text-xs font-semibold text-[#D71920] bg-neutral-50 border-t border-neutral-200 flex items-center justify-center gap-1"
                    >
                      <span>View all {filteredProducts.length} results</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <p className="px-3 py-3 text-xs text-neutral-500 text-center">
                    No products found matching &ldquo;{searchQuery.trim()}&rdquo;
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-col space-y-2">
            {navLinks.map((link) => {
              const isActive = currentRoute === link.route || (link.route === '/menu' && currentRoute.startsWith('/menu'));
              return (
                <button
                  key={link.route}
                  onClick={() => handleNavClick(link.route)}
                  className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-red-50 text-[#D71920] font-semibold'
                      : 'text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-neutral-100 space-y-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenQuoteModal();
              }}
              className="w-full py-3 px-4 text-center text-sm font-semibold text-white bg-[#D71920] rounded-lg shadow-sm"
            >
              Get a Free Quote
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
