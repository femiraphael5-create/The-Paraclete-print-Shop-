import React from 'react';
import { 
  ArrowRight, 
  MessageCircle, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  Palette, 
  Send, 
  Sliders, 
  ChevronRight,
  Printer,
  PackageCheck
} from 'lucide-react';
import { Product, SiteSettings, RecentProject, Testimonial, FAQItem } from '../types';
import { ProductVisual } from '../components/ProductVisual';
import { FloatingPictureFrame } from '../components/FloatingPictureFrame';
import { TestimonialCarousel } from '../components/TestimonialCarousel';
import { RecentProjectsSection } from '../components/RecentProjectsSection';
import { FAQSection } from '../components/FAQSection';

interface HomePageProps {
  products: Product[];
  recentProjects: RecentProject[];
  testimonials: Testimonial[];
  faqs?: FAQItem[];
  settings: SiteSettings;
  navigate: (route: string) => void;
  onSelectProductForOrder: (product: Product) => void;
  onOpenQuoteModal: (prefillTitle?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  recentProjects,
  testimonials,
  faqs = [],
  settings,
  navigate,
  onSelectProductForOrder,
  onOpenQuoteModal,
}) => {
  // Filter featured products or first 6 products
  const featuredProducts = products.filter((p) => p.is_featured && p.is_active).slice(0, 6);
  const displayProducts = featuredProducts.length >= 4 ? featuredProducts : products.slice(0, 6);

  const whatsappHeroUrl = `https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(
    'Hello The Paraclete Print Shop, I would like to make an enquiry about printing services.'
  )}`;

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-white pt-6 pb-12 sm:pt-10 sm:pb-16 border-b border-neutral-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Trust Tag */}
              <div className="inline-flex items-center gap-2 text-xs font-mono text-neutral-600 tracking-wide uppercase">
                <span className="w-2 h-2 rounded-full bg-[#D71920]" />
                <span>{settings.trust_message}</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#151515] tracking-tight leading-[1.12] font-heading">
                {settings.hero_headline}
              </h1>

              {/* Subheadline */}
              <p className="text-base sm:text-lg text-neutral-600 leading-relaxed max-w-xl">
                {settings.hero_subheadline}
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  onClick={() => navigate('/menu')}
                  className="px-6 py-3.5 text-sm font-bold text-white bg-[#D71920] hover:bg-[#b8141a] rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  <span>Explore Our Products</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={whatsappHeroUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 text-sm font-semibold text-white bg-[#138A43] hover:bg-[#0f6e35] rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>Chat With Us on WhatsApp</span>
                </a>
              </div>

              {/* Quick Proof Metrics / Highlights */}
              <div className="pt-6 border-t border-neutral-200/80 grid grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="font-bold text-base sm:text-lg text-[#151515] font-mono">{settings?.phone_number || '09027771959'}</p>
                  <p className="text-neutral-500">Direct Support</p>
                </div>
                <div>
                  <p className="font-bold text-base sm:text-lg text-[#151515] font-mono">₦ Naira</p>
                  <p className="text-neutral-500">Transparent Pricing</p>
                </div>
                <div>
                  <p className="font-bold text-base sm:text-lg text-[#151515] font-mono">Nationwide</p>
                  <p className="text-neutral-500">Prompt Delivery</p>
                </div>
              </div>

            </div>

            {/* Right Visual Column — Dedicated White Spot for Hovering Picture Frame + Full Production Lab Showcase */}
            <div className="lg:col-span-5 space-y-4 sm:space-y-5">
              
              {/* White Empty Spot Showcase for Floating Picture Frame — No Details Covered */}
              <div className="bg-gradient-to-r from-neutral-50/90 via-white to-amber-50/40 rounded-2xl border border-neutral-200/90 p-4 sm:p-5 shadow-sm flex items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100/70 border border-amber-300/60 text-[10px] font-mono font-bold text-amber-900 uppercase tracking-wide">
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    <span>Personalized Framing Lab</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-[#151515] font-heading truncate">
                    {settings?.hovering_frame_title || 'Handcrafted Picture Frame'}
                  </h3>
                  <p className="text-[11px] text-neutral-500 leading-snug line-clamp-2">
                    {settings?.hovering_frame_subtitle || 'Solid timber bevel with archival museum finish & wall-mount plaque.'}
                  </p>
                  <button
                    onClick={() => navigate('/product/personalized-picture-frame')}
                    className="pt-1 text-[11px] font-bold text-[#D71920] hover:text-[#b8141a] inline-flex items-center gap-1 transition-colors"
                  >
                    <span>Order Custom Framing</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {/* The Floating Picture Frame stationed freely in the clean white empty spot */}
                <div className="shrink-0 py-3 pr-2 flex items-center justify-center">
                  <FloatingPictureFrame
                    size="md"
                    onClick={() => navigate('/product/personalized-picture-frame')}
                    showBadge={true}
                    customImageUrl={settings?.hovering_frame_image_url}
                    title={settings?.hovering_frame_title || 'Family Portrait'}
                    subtitle={settings?.hovering_frame_subtitle || 'Museum Glass Finish'}
                    plaqueText={settings?.hovering_frame_plaque || 'The Paraclete Print'}
                    badgeText={settings?.hovering_frame_badge || 'Frames'}
                  />
                </div>
              </div>

              {/* Complete Production Lab Showcase Card — 100% Unobscured & Pristine */}
              <div className="relative rounded-2xl bg-neutral-900 border border-neutral-800 p-4 sm:p-5 shadow-2xl overflow-hidden group">
                {/* Print Studio Setup representation */}
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 flex flex-col justify-between p-5 border border-neutral-800">
                  
                  {/* Top Bar with Registration marks */}
                  <div className="flex justify-between items-center text-[10px] font-mono text-neutral-400 border-b border-neutral-800 pb-2">
                    <span className="flex items-center gap-1 text-white font-bold">
                      <Printer className="w-3.5 h-3.5 text-[#D71920]" />
                      THE PARACLETE PRODUCTION LAB
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-cyan-400" />
                      <span className="w-2 h-2 rounded-full bg-pink-500" />
                      <span className="w-2 h-2 rounded-full bg-yellow-400" />
                      <span className="w-2 h-2 rounded-full bg-white" />
                    </div>
                  </div>

                  {/* Visual composition of products */}
                  <div className="grid grid-cols-2 gap-3 my-auto py-2">
                    {/* Banner Card */}
                    <div className="p-3 rounded-lg bg-gradient-to-r from-red-600 to-rose-700 text-white shadow-lg space-y-1">
                      <span className="text-[8px] font-mono uppercase bg-black/30 px-1 py-0.5 rounded">Flex & Roll-Up</span>
                      <h4 className="text-xs font-bold uppercase leading-tight">Large-Format Banners</h4>
                      <p className="text-[9px] text-red-100">Weatherproof Solvent Print</p>
                    </div>

                    {/* Picture Frame card */}
                    <div className="p-3 rounded-lg bg-neutral-950 text-white border border-amber-900/60 shadow-lg space-y-1">
                      <span className="text-[8px] font-mono uppercase text-amber-400 bg-amber-400/10 px-1 py-0.5 rounded">Gallery Matte</span>
                      <h4 className="text-xs font-bold uppercase leading-tight text-white">Picture Framing</h4>
                      <p className="text-[9px] text-neutral-400">High-Definition Photo Mounts</p>
                    </div>

                    {/* Flyers card */}
                    <div className="p-3 rounded-lg bg-white text-neutral-900 shadow-lg space-y-1">
                      <span className="text-[8px] font-mono uppercase text-[#D71920] font-bold">Full Colour A5</span>
                      <h4 className="text-xs font-bold uppercase leading-tight">Event Flyers</h4>
                      <p className="text-[9px] text-neutral-500">150gsm / 250gsm Gloss</p>
                    </div>

                    {/* Business card */}
                    <div className="p-3 rounded-lg bg-neutral-800 text-white border border-neutral-700 shadow-lg space-y-1">
                      <span className="text-[8px] font-mono uppercase text-neutral-300">350gsm Heavy</span>
                      <h4 className="text-xs font-bold uppercase leading-tight">Business Cards</h4>
                      <p className="text-[9px] text-neutral-400">Velvet Matte & Spot Foil</p>
                    </div>
                  </div>

                  {/* Bottom Strip */}
                  <div className="pt-2 border-t border-neutral-800 flex items-center justify-between text-[10px] text-neutral-400">
                    <span>Authentic Print Media Craftsmanship</span>
                    <span className="text-[#D71920] font-semibold">Strict Quality Control</span>
                  </div>
                </div>

                {/* Floating Badge */}
                <div className="absolute -bottom-2 -left-2 bg-white text-neutral-900 px-3.5 py-2 rounded-lg shadow-xl border border-neutral-200 text-xs flex items-center gap-2">
                  <PackageCheck className="w-4 h-4 text-[#138A43]" />
                  <span className="font-semibold">Fast Turnaround Across Nigeria</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-[#D71920] font-bold mb-1">
              Popular Catalog Items
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#151515] font-heading">
              Featured Printing Products
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 mt-1 max-w-xl">
              High-quality print media tailored for Nigerian companies, celebrations, churches, and institutions.
            </p>
          </div>

          <button
            onClick={() => navigate('/menu')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D71920] hover:text-[#b8141a] group self-start md:self-auto"
          >
            <span>View All Products</span>
            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {displayProducts.map((product) => (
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
                    className="group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>

                {/* Card Content */}
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-neutral-500">
                    <span className="font-mono text-[11px] uppercase tracking-wide">
                      {product.price_label || 'Starting from'}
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

                  <div className="text-[11px] text-neutral-500 font-mono pt-1">
                    Unit: {product.price_unit}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-5 pt-0 grid grid-cols-2 gap-2 border-t border-neutral-100 mt-2">
                <button
                  onClick={() => navigate(`/product/${encodeURIComponent(product.slug)}`)}
                  className="py-2 px-3 text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors text-center"
                >
                  View Details
                </button>
                <button
                  onClick={() => onSelectProductForOrder(product)}
                  className="py-2 px-3 text-xs font-semibold text-white bg-[#D71920] hover:bg-[#b8141a] rounded-lg transition-colors text-center flex items-center justify-center gap-1"
                >
                  <span>Order Now</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <button
            onClick={() => navigate('/menu')}
            className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition-colors"
          >
            <span>Explore Complete Printing Catalogue (10+ Categories)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* RECENT PROJECTS GALLERY */}
      <RecentProjectsSection
        projects={recentProjects}
        settings={settings}
        onOpenQuoteModal={onOpenQuoteModal}
        navigate={navigate}
      />

      {/* WHY CHOOSE US */}
      <section className="bg-neutral-50 py-16 border-y border-neutral-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-mono uppercase tracking-widest text-[#D71920] font-bold">
              Our Commitment
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#151515] font-heading">
              Why Choose The Paraclete Print Shop?
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600">
              Dependable print engineering with transparent communication from artwork to delivery.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl border border-neutral-200 space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-red-50 text-[#D71920] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-[#151515] font-heading">Quality Finishing</h4>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Professional presentation, sharp color calibration, and clean edge trimming on every production run.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-neutral-200 space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-red-50 text-[#D71920] flex items-center justify-center">
                <Palette className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-[#151515] font-heading">Creative Solutions</h4>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Printing that helps brands, organizations, and events communicate clearly and stand out with distinction.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-neutral-200 space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-red-50 text-[#D71920] flex items-center justify-center">
                <Sliders className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-[#151515] font-heading">Multiple Print Options</h4>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Comprehensive range of materials, sizes, and finishes for businesses, churches, schools, and private celebrations.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-neutral-200 space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#138A43] flex items-center justify-center">
                <Send className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-[#151515] font-heading">Easy Ordering</h4>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Send your specifications effortlessly through WhatsApp to get real-time support and instant review.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="text-xs font-mono uppercase tracking-widest text-[#D71920] font-bold">
            Simple 3-Step Process
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#151515] font-heading">
            How Printing With Us Works
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600">
            A frictionless workflow built for Nigerian customers and businesses.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="relative p-6 rounded-2xl bg-white border border-neutral-200 space-y-3">
            <span className="text-3xl font-black text-neutral-300 font-mono">01</span>
            <h3 className="text-base font-bold text-[#151515] font-heading">
              Choose Your Product
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Browse our printing catalogue from banners and flyers to picture frames, corporate stationery, and souvenir gift bags.
            </p>
          </div>

          <div className="relative p-6 rounded-2xl bg-white border border-neutral-200 space-y-3">
            <span className="text-3xl font-black text-neutral-300 font-mono">02</span>
            <h3 className="text-base font-bold text-[#151515] font-heading">
              Submit Your Requirements
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Tell us your required quantity, dimensions, paper grade, design status, and preferred delivery or pickup location.
            </p>
          </div>

          <div className="relative p-6 rounded-2xl bg-white border border-neutral-200 space-y-3">
            <span className="text-3xl font-black text-[#D71920] font-mono">03</span>
            <h3 className="text-base font-bold text-[#151515] font-heading">
              Confirm and Print
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Discuss pricing, proof approvals, payment arrangements, and production lead time directly with our print team on WhatsApp.
            </p>
          </div>
        </div>

        <div className="mt-8 p-4 bg-amber-50/80 border border-amber-200 rounded-xl text-center text-xs text-amber-900 max-w-2xl mx-auto">
          Please note: Final pricing and production timelines depend on exact dimensions, paper stock availability, and order volume.
        </div>
      </section>

      {/* CUSTOMER TESTIMONIALS CAROUSEL */}
      <TestimonialCarousel
        testimonials={testimonials}
        settings={settings}
        onOpenQuoteModal={onOpenQuoteModal}
        navigate={navigate}
      />

      {/* FREQUENTLY ASKED QUESTIONS SECTION */}
      <FAQSection
        faqs={faqs}
        onOpenQuoteModal={onOpenQuoteModal}
        whatsappNumber={settings.whatsapp_number}
        navigate={navigate}
      />

      {/* CUSTOMER CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="bg-[#151515] text-white rounded-3xl p-8 sm:p-12 lg:p-16 text-center space-y-6 relative overflow-hidden shadow-2xl">
          <div className="max-w-2xl mx-auto space-y-3 relative z-10">
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight font-heading">
              Ready to Bring Your Next Idea to Print?
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Tell us what you need, and let’s create something outstanding for your brand or event.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 relative z-10 pt-2">
            <button
              onClick={() => navigate('/menu')}
              className="w-full sm:w-auto px-6 py-3.5 text-xs font-bold text-white bg-[#D71920] hover:bg-[#b8141a] rounded-xl shadow-md transition-all"
            >
              Browse Products
            </button>
            <button
              onClick={() => onOpenQuoteModal()}
              className="w-full sm:w-auto px-6 py-3.5 text-xs font-semibold text-neutral-900 bg-white hover:bg-neutral-100 rounded-xl shadow-md transition-all"
            >
              Request a Custom Quote
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
