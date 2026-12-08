import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  SlidersHorizontal, 
  X, 
  ArrowUpDown, 
  Package, 
  ChevronRight,
  Filter
} from 'lucide-react';
import { Product, Category } from '../types';
import { ProductVisual } from '../components/ProductVisual';

interface MenuPageProps {
  products: Product[];
  categories: Category[];
  initialCategorySlug?: string;
  initialSearchQuery?: string;
  navigate: (route: string) => void;
  onSelectProductForOrder: (product: Product) => void;
}

export const MenuPage: React.FC<MenuPageProps> = ({
  products,
  categories,
  initialCategorySlug = '',
  initialSearchQuery = '',
  navigate,
  onSelectProductForOrder,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategorySlug || 'all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  useEffect(() => {
    setSearchQuery(initialSearchQuery);
  }, [initialSearchQuery]);

  useEffect(() => {
    setSelectedCategory(initialCategorySlug || 'all');
  }, [initialCategorySlug]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (!p.is_active) return false;

      // Category filter
      if (selectedCategory !== 'all') {
        const cat = categories.find((c) => c.slug === selectedCategory || c.id === selectedCategory);
        if (cat && p.category_id !== cat.id) {
          return false;
        }
      }

      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = p.name.toLowerCase().includes(query);
        const matchesDesc = p.description.toLowerCase().includes(query);
        const matchesShort = p.short_description.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc && !matchesShort) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (a.is_featured && !b.is_featured) return -1;
      if (!a.is_featured && b.is_featured) return 1;
      return a.sort_order - b.sort_order;
    });
  }, [products, categories, selectedCategory, searchQuery, sortBy]);

  const activeCategoryObject = categories.find((c) => c.slug === selectedCategory || c.id === selectedCategory);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSortBy('featured');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <span className="text-xs font-mono uppercase tracking-widest text-[#D71920] font-bold">
          Product Catalogue
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-[#151515] font-heading">
          Our Printing Products
        </h1>
        <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl leading-relaxed">
          Browse professional printing solutions for commercial, promotional, religious, educational, and personalized needs. Select any product to specify dimensions, materials, and submit your order directly via WhatsApp.
        </p>
      </div>

      {/* Search & Sort Controls Bar */}
      <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-200/80 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search banners, flyers, cards, frames..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-9 py-2.5 text-xs bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:border-transparent"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort & Count */}
        <div className="flex items-center justify-between w-full md:w-auto gap-4 text-xs text-neutral-600">
          <span className="whitespace-nowrap font-mono">
            Showing <strong className="text-neutral-900">{filteredProducts.length}</strong> items
          </span>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-3.5 h-3.5 text-neutral-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 text-xs bg-white border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
            >
              <option value="featured">Sort by: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills Filter Bar */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs text-neutral-500 pb-1">
          <Filter className="w-3.5 h-3.5" />
          <span className="font-semibold uppercase tracking-wider text-[11px]">Filter by Category:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              selectedCategory === 'all'
                ? 'bg-[#151515] text-white shadow-sm'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            All Products
          </button>
          {categories.filter((c) => c.is_active).map((cat) => {
            const isSelected = selectedCategory === cat.slug || selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isSelected
                    ? 'bg-[#D71920] text-white shadow-sm'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Headline if filtered */}
      {activeCategoryObject && selectedCategory !== 'all' && (
        <div className="p-4 bg-red-50/60 border border-red-200 rounded-xl flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-neutral-900 font-heading">
              {activeCategoryObject.name}
            </h3>
            <p className="text-xs text-neutral-600 mt-0.5">{activeCategoryObject.description}</p>
          </div>
          <button
            onClick={() => setSelectedCategory('all')}
            className="text-xs text-[#D71920] hover:underline font-semibold"
          >
            Clear Filter
          </button>
        </div>
      )}

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-16 text-center space-y-4 bg-neutral-50 rounded-2xl border border-neutral-200">
          <Package className="w-12 h-12 text-neutral-400 mx-auto" />
          <div>
            <h4 className="text-base font-bold text-neutral-900 font-heading">No Products Found</h4>
            <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
              We couldn't find any printing products matching your current search or category criteria.
            </p>
          </div>
          <button
            onClick={resetFilters}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#151515] rounded-lg hover:bg-neutral-800"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredProducts.map((product) => {
            const categoryObj = categories.find((c) => c.id === product.category_id);
            return (
              <div
                key={product.id}
                className="group bg-white rounded-xl border border-neutral-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
              >
                <div>
                  {/* Visual */}
                  <div 
                    className="cursor-pointer overflow-hidden"
                    onClick={() => navigate(`/product/${encodeURIComponent(product.slug)}`)}
                  >
                    <ProductVisual
                      imageKey={product.image_path}
                      name={product.name}
                      aspect="4:3"
                      className="group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between text-xs text-neutral-500">
                      <span className="font-mono text-[10px] uppercase text-[#D71920] font-semibold tracking-wider">
                        {categoryObj?.name || 'Printing'}
                      </span>
                      <span className="font-bold text-[#151515] text-sm font-mono">
                        ₦{product.price.toLocaleString()}
                      </span>
                    </div>

                    <h3 
                      onClick={() => navigate(`/product/${encodeURIComponent(product.slug)}`)}
                      className="text-base font-bold text-neutral-900 group-hover:text-[#D71920] transition-colors cursor-pointer font-heading"
                    >
                      {product.name}
                    </h3>

                    <p className="text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                      {product.short_description}
                    </p>

                    {/* Spec tags */}
                    <div className="text-[11px] text-neutral-500 font-mono pt-1 space-y-0.5">
                      <p>Pricing: <span className="text-neutral-800">{product.price_label}</span> ({product.price_unit})</p>
                      {product.available_sizes?.length > 0 && (
                        <p className="truncate">Sizes: {product.available_sizes.slice(0, 3).join(', ')}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="p-5 pt-0 grid grid-cols-2 gap-2 border-t border-neutral-100 mt-2">
                  <button
                    onClick={() => navigate(`/product/${encodeURIComponent(product.slug)}`)}
                    className="py-2 px-3 text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors text-center"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => onSelectProductForOrder(product)}
                    className="py-2 px-3 text-xs font-semibold text-white bg-[#D71920] hover:bg-[#b8141a] rounded-lg transition-colors text-center"
                  >
                    Order Now
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Note about bespoke orders */}
      <div className="p-6 bg-neutral-50 rounded-2xl border border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-neutral-900 font-heading">
            Need a Custom Size or Large Contract Printing?
          </h4>
          <p className="text-xs text-neutral-600">
            We handle institutional orders for universities, political rallies, ministries, and manufacturing firms across Nigeria.
          </p>
        </div>
        <button
          onClick={() => navigate('/contact')}
          className="px-5 py-2.5 text-xs font-semibold text-white bg-[#151515] hover:bg-neutral-800 rounded-lg whitespace-nowrap shrink-0 transition-colors"
        >
          Contact for Special Orders
        </button>
      </div>
    </div>
  );
};
