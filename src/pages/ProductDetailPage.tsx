import React, { useState } from 'react';
import { 
  ArrowLeft, 
  MessageCircle, 
  Check, 
  ShieldAlert, 
  Layers, 
  FileCheck, 
  Sparkles, 
  Tag, 
  ArrowRight,
  Printer 
} from 'lucide-react';
import { Product, Category } from '../types';
import { ProductVisual } from '../components/ProductVisual';
import { INITIAL_PRODUCTS } from '../data/seedData';

interface ProductDetailPageProps {
  slug: string;
  products: Product[];
  categories: Category[];
  navigate: (route: string) => void;
  onSelectProductForOrder: (product: Product) => void;
}

const normalizeSlug = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  slug,
  products,
  categories,
  navigate,
  onSelectProductForOrder,
}) => {
  const activeProducts = products.filter((p) => p.is_active);
  const decodedSlug = (() => {
    try {
      return decodeURIComponent(slug).trim();
    } catch {
      return slug.trim();
    }
  })();
  const normalizedTarget = normalizeSlug(decodedSlug);

  let product =
    activeProducts.find((p) => p.slug === decodedSlug || p.id === decodedSlug) ||
    activeProducts.find(
      (p) =>
        p.slug.trim().toLowerCase() === decodedSlug.toLowerCase() ||
        normalizeSlug(p.slug) === normalizedTarget ||
        normalizeSlug(p.name) === normalizedTarget
    );

  // If visitor clicked the hovering Picture Frame showcase before starter frame products were seeded in Supabase
  if (!product && normalizedTarget === 'personalized-picture-frame') {
    product =
      activeProducts.find(
        (p) =>
          p.category_id === 'cat-frames' ||
          p.slug.toLowerCase().includes('frame') ||
          p.name.toLowerCase().includes('frame')
      ) || INITIAL_PRODUCTS.find((p) => p.slug === 'personalized-picture-frame');
  }

  const [selectedQty] = useState(product?.minimum_quantity || 1);

  // Fallback / 404 state if product not found
  if (!product) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-50 text-[#D71920] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-neutral-900 font-heading">
          Product Not Found
        </h2>
        <p className="text-xs sm:text-sm text-neutral-600">
          The requested printing product does not exist, may have been renamed, or is currently inactive.
        </p>
        <div className="pt-2">
          <button
            onClick={() => navigate('/menu')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#D71920] rounded-lg hover:bg-[#b8141a]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Product Catalogue</span>
          </button>
        </div>
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.category_id);

  // Estimated price calculation
  void (selectedQty * product.price);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Back button & Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-neutral-500">
        <button
          onClick={() => navigate('/menu')}
          className="hover:text-neutral-900 flex items-center gap-1 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Catalogue</span>
        </button>
        <span>/</span>
        <span className="text-neutral-400">{category?.name || 'Category'}</span>
        <span>/</span>
        <span className="text-neutral-900 font-semibold truncate max-w-[200px]">{product.name}</span>
      </div>

      {/* Main PDP Split (Lead with imagery + Contiguous Purchase Module) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        
        {/* Left Column: Visual Showcase */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-2xl overflow-hidden border border-neutral-200 shadow-md bg-white">
            <ProductVisual
              imageKey={product.image_path}
              name={product.name}
              aspect="4:3"
              className="w-full"
            />
          </div>

          {/* Feature Badges / Highlights */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-3 bg-neutral-50 border border-neutral-200/80 rounded-xl text-center space-y-1">
              <span className="text-[10px] font-mono text-neutral-500 uppercase block">Printing Grade</span>
              <span className="text-xs font-bold text-neutral-900 block">High Definition</span>
            </div>
            <div className="p-3 bg-neutral-50 border border-neutral-200/80 rounded-xl text-center space-y-1">
              <span className="text-[10px] font-mono text-neutral-500 uppercase block">Min. Quantity</span>
              <span className="text-xs font-bold text-neutral-900 block">{product.minimum_quantity} {product.price_unit}</span>
            </div>
            <div className="p-3 bg-neutral-50 border border-neutral-200/80 rounded-xl text-center space-y-1">
              <span className="text-[10px] font-mono text-neutral-500 uppercase block">Ordering Mode</span>
              <span className="text-xs font-bold text-[#138A43] block">Direct WhatsApp</span>
            </div>
          </div>
        </div>

        {/* Right Column: Contiguous Purchase Module */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase text-[#D71920] font-bold tracking-wider">
              {category?.name || 'Printing Solution'}
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#151515] font-heading leading-tight">
              {product.name}
            </h1>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed pt-1">
              {product.short_description}
            </p>
          </div>

          {/* Pricing Box */}
          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono uppercase text-neutral-500 block">
                {product.price_label || 'Starting from'}
              </span>
              <div className="text-2xl sm:text-3xl font-black text-[#151515] font-mono">
                ₦{product.price.toLocaleString()}
                <span className="text-xs font-normal text-neutral-500 ml-1">/ {product.price_unit}</span>
              </div>
            </div>
            <div className="text-right text-[11px] text-neutral-500">
              <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium border border-emerald-200">
                In Stock & Active
              </span>
            </div>
          </div>

          {/* Specifications Grid */}
          <div className="space-y-4 pt-2 text-xs">
            {/* Sizes */}
            {product.available_sizes?.length > 0 && (
              <div>
                <span className="font-bold text-neutral-900 block mb-2 font-mono uppercase tracking-wide text-[11px]">
                  Available Dimensions & Sizes:
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.available_sizes.map((size) => (
                    <span
                      key={size}
                      className="px-3 py-1.5 bg-neutral-100 text-neutral-800 rounded-lg text-xs font-medium border border-neutral-200"
                    >
                      {size}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Materials */}
            {product.available_materials?.length > 0 && (
              <div>
                <span className="font-bold text-neutral-900 block mb-2 font-mono uppercase tracking-wide text-[11px]">
                  Available Stock & Materials:
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.available_materials.map((mat) => (
                    <span
                      key={mat}
                      className="px-3 py-1.5 bg-neutral-100 text-neutral-800 rounded-lg text-xs font-medium border border-neutral-200"
                    >
                      {mat}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Finishing */}
            {product.finishing_options?.length > 0 && (
              <div>
                <span className="font-bold text-neutral-900 block mb-2 font-mono uppercase tracking-wide text-[11px]">
                  Finishing & Binding Options:
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.finishing_options.map((fin) => (
                    <span
                      key={fin}
                      className="px-3 py-1.5 bg-neutral-100 text-neutral-800 rounded-lg text-xs font-medium border border-neutral-200"
                    >
                      {fin}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Primary Order Action Button */}
          <div className="pt-4 space-y-3">
            <button
              onClick={() => onSelectProductForOrder(product)}
              className="w-full py-4 px-6 text-sm font-bold text-white bg-[#D71920] hover:bg-[#b8141a] rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <span>Order This Product Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-neutral-500 text-center">
              Clicking Order opens our custom order form. Your specifications will be transferred to our WhatsApp print desk for quotation and scheduling.
            </p>
          </div>

          {/* Detailed Full Description */}
          <div className="pt-6 border-t border-neutral-200 space-y-3">
            <h3 className="text-sm font-bold text-neutral-900 uppercase font-mono tracking-wider">
              Detailed Product Description
            </h3>
            <div className="text-xs text-neutral-600 leading-relaxed space-y-2">
              <p>{product.description}</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
