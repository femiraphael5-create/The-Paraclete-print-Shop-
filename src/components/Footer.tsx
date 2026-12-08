import React, { useRef } from 'react';
import { 
  Phone, 
  MessageCircle, 
  ArrowUpRight 
} from 'lucide-react';
import { SiteSettings, Category } from '../types';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  navigate: (route: string) => void;
  settings: SiteSettings;
  categories: Category[];
}

export const Footer: React.FC<FooterProps> = ({
  navigate,
  settings,
  categories,
}) => {
  const currentYear = new Date().getFullYear();
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  const handleCopyrightTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      navigate('/admin');
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 2000);
  };

  const handleCategoryClick = (catSlug: string) => {
    navigate(`/menu?category=${catSlug}`);
  };

  return (
    <footer className="bg-[#151515] text-white border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          
          {/* Column 1: Brand Info */}
          <div className="space-y-4">
            <div className="bg-white p-2.5 rounded-xl inline-block shadow-sm">
              <BrandLogo 
                size="sm" 
                customLogoUrl={settings?.custom_logo_url}
                altText={settings?.custom_logo_alt || "The Paraclete Print Shop Int'l Logo"}
              />
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed max-w-sm">
              Professional Nigerian printing and print media company providing quality printing solutions for businesses, churches, schools, events, and individuals.
            </p>
            <div className="pt-2 text-xs text-neutral-400 space-y-1">
              <p className="text-white font-medium">Business Hours:</p>
              <p>{settings.business_hours}</p>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-400 mb-4 font-bold">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-xs text-neutral-300">
              <li>
                <button
                  onClick={() => navigate('/')}
                  className="hover:text-white transition-colors text-left"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/about')}
                  className="hover:text-white transition-colors text-left"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/menu')}
                  className="hover:text-white transition-colors text-left"
                >
                  Products Catalogue (Menu)
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/contact')}
                  className="hover:text-white transition-colors text-left"
                >
                  Contact & Quotations
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    navigate('/');
                    setTimeout(() => {
                      document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  }}
                  className="hover:text-white transition-colors text-left"
                >
                  FAQs (Times & Delivery)
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Popular Categories */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-400 mb-4 font-bold">
              Printing Categories
            </h4>
            <ul className="space-y-2 text-xs text-neutral-300">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => handleCategoryClick(cat.slug)}
                    className="hover:text-[#D71920] transition-colors text-left line-clamp-1"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={() => navigate('/menu')}
                  className="text-[#D71920] hover:underline font-semibold flex items-center gap-1 text-[11px] pt-1"
                >
                  <span>View All Categories</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & WhatsApp */}
          <div className="space-y-4">
            <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-400 font-bold">
              Direct Contact
            </h4>
            <div className="space-y-2.5 text-xs">
              <a
                href={`tel:${settings.phone_number}`}
                className="flex items-center gap-2.5 text-neutral-300 hover:text-white transition-colors"
              >
                <div className="w-7 h-7 rounded bg-neutral-800 flex items-center justify-center text-[#D71920]">
                  <Phone className="w-3.5 h-3.5" />
                </div>
                <span>{settings.phone_number}</span>
              </a>

              <a
                href={`https://wa.me/${(settings.whatsapp_number || '2349027771959').replace(/\D/g, '')}?text=${encodeURIComponent('Hello The Paraclete Print Shop, I would like to make an enquiry about printing services.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-neutral-300 hover:text-[#138A43] transition-colors"
              >
                <div className="w-7 h-7 rounded bg-[#138A43]/20 flex items-center justify-center text-[#138A43]">
                  <MessageCircle className="w-3.5 h-3.5" />
                </div>
                <span>WhatsApp: {settings.phone_number}</span>
              </a>
            </div>

            <div className="pt-2">
              <a
                href={`https://wa.me/${(settings.whatsapp_number || '2349027771959').replace(/\D/g, '')}?text=${encodeURIComponent('Hello The Paraclete Print Shop, I need a quotation for a print project.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-white bg-[#138A43] hover:bg-[#0f6e35] rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p onClick={handleCopyrightTap} className="select-none">
            © {currentYear} The Paraclete Print Shop. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <button
              onClick={() => navigate('/privacy')}
              className="hover:text-neutral-300 transition-colors"
            >
              Privacy Policy
            </button>
            <span aria-hidden="true" className="text-neutral-700">·</span>
            <button
              onClick={() => navigate('/terms')}
              className="hover:text-neutral-300 transition-colors"
            >
              Terms & Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
