import React from 'react';
import { 
  ArrowRight, 
  Target, 
  Compass, 
  Layers, 
  FileText, 
  Image as ImageIcon, 
  BookOpen, 
  GraduationCap, 
  ShoppingBag, 
  Tag, 
  SlidersHorizontal,
  CheckCircle 
} from 'lucide-react';
import { ProductVisual } from '../components/ProductVisual';

interface AboutPageProps {
  navigate: (route: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ navigate }) => {
  const services = [
    {
      title: 'Large-Format Printing',
      desc: 'Flex vinyl banners, roll-up exhibition stands, teardrop flags, mesh backdrops, and billboard displays engineered with weather-resistant inks.',
      icon: Layers,
    },
    {
      title: 'Business & Promotional Printing',
      desc: 'A5/A6 handbills, promotional brochures, presentation folders, product catalogs, and flyers designed to drive customer engagement.',
      icon: FileText,
    },
    {
      title: 'Picture Framing & Photo Products',
      desc: 'High-resolution photographic enlargements mounted in handcrafted timber, floating acrylic, and modern gallery frames with museum glass.',
      icon: ImageIcon,
    },
    {
      title: 'Event & Church Printing',
      desc: 'Crusade banners, wedding invitation suites, anniversary programs, order of service booklets, and commemorative table place cards.',
      icon: BookOpen,
    },
    {
      title: 'School & Educational Materials',
      desc: 'Customized student exercise books, branded report cards, school identity cards, examination answer sheets, and graduation certificates.',
      icon: GraduationCap,
    },
    {
      title: 'Corporate Branding & Stationery',
      desc: 'Luxury business cards, executive letterheads, invoice/receipt booklets, envelope overprints, and branded corporate notepads.',
      icon: SlidersHorizontal,
    },
    {
      title: 'Packaging & Labels',
      desc: 'Reinforced Kraft paper gift bags, cosmetic bottle labels, food product packaging, and customized seal stickers.',
      icon: ShoppingBag,
    },
    {
      title: 'Custom Printing & Bulk Orders',
      desc: 'Bespoke print dimensions, specialty gold and silver hot-foil stamping, embossed monograms, and institutional print contracts.',
      icon: Tag,
    },
  ];

  return (
    <div className="space-y-16 py-8">
      {/* Intro Header */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <span className="text-xs font-mono uppercase tracking-widest text-[#D71920] font-bold">
          Our Story & Values
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-[#151515] tracking-tight font-heading">
          About The Paraclete Print Shop
        </h1>
        <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
          The Paraclete Print Shop is a Nigerian print media business committed to helping individuals, businesses, churches, schools, and organizations turn their ideas into quality printed materials. From promotional banners and business flyers to personalized picture frames and branded stationery, we provide printing solutions designed to help our customers communicate, celebrate, and grow.
        </p>
      </section>

      {/* Mission & Vision */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-8 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-red-100 text-[#D71920] flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#151515] font-heading">Our Mission</h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              To make quality printing accessible to Nigerian businesses and individuals through dependable service, creative solutions, and professional finishing.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-neutral-900 text-white flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#151515] font-heading">Our Vision</h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              To become a trusted print media brand known for quality, creativity, and customer satisfaction.
            </p>
          </div>
        </div>
      </section>

      {/* What We Do */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="text-xs font-mono uppercase tracking-widest text-[#D71920] font-bold">
            Full Service Print Media
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#151515] font-heading">
            What We Do
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600">
            From design optimization to large-format output and precision bindery.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((srv) => {
            const Icon = srv.icon;
            return (
              <div
                key={srv.title}
                className="p-6 rounded-xl bg-white border border-neutral-200 hover:border-neutral-300 transition-colors space-y-2.5"
              >
                <div className="w-9 h-9 rounded-lg bg-neutral-100 text-[#D71920] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold text-neutral-900 font-heading">
                  {srv.title}
                </h4>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  {srv.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Gallery Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 rounded-2xl bg-neutral-900 text-white space-y-8">
          <div className="max-w-xl">
            <span className="text-xs font-mono uppercase text-[#D71920] font-bold">
              Craftsmanship & Finishing
            </span>
            <h3 className="text-xl sm:text-2xl font-bold font-heading text-white mt-1">
              Sample Products & Production Gallery
            </h3>
            <p className="text-xs text-neutral-400 mt-2">
              A look at the diverse media formats produced at The Paraclete Print Shop.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <ProductVisual imageKey="banner_flex" name="Flex Banner" aspect="1:1" className="rounded-lg" />
            <ProductVisual imageKey="cards_business" name="Business Cards" aspect="1:1" className="rounded-lg" />
            <ProductVisual imageKey="frame_picture" name="Framed Photo" aspect="1:1" className="rounded-lg" />
            <ProductVisual imageKey="flyers_a5" name="A5 Flyers" aspect="1:1" className="rounded-lg" />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="text-center py-6">
        <button
          onClick={() => navigate('/menu')}
          className="inline-flex items-center gap-2 px-8 py-3.5 text-xs font-bold text-white bg-[#D71920] hover:bg-[#b8141a] rounded-xl shadow-md transition-all active:scale-95"
        >
          <span>Explore Our Printing Products</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
};
