import React, { useState, useMemo } from 'react';
import { 
  HelpCircle, 
  ChevronDown, 
  Search, 
  Clock, 
  Truck, 
  FileCheck2, 
  CreditCard, 
  MessageCircle, 
  Sparkles,
  ArrowRight,
  X,
  FileQuestion
} from 'lucide-react';
import { FAQItem } from '../types';

interface FAQSectionProps {
  faqs: FAQItem[];
  onOpenQuoteModal?: () => void;
  whatsappNumber?: string;
  navigate?: (path: string) => void;
}

export const FAQSection: React.FC<FAQSectionProps> = ({
  faqs = [],
  onOpenQuoteModal,
  whatsappNumber = '09027771959',
  navigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string | null>('faq-time-standard'); // First item expanded by default

  // Filter active FAQs
  const activeFaqs = useMemo(() => {
    return faqs.filter((f) => f.is_active);
  }, [faqs]);

  // Categories config with icons
  const categories = [
    { id: 'all', label: 'All Questions', count: activeFaqs.length, icon: HelpCircle },
    { 
      id: 'printing_times', 
      label: 'Printing Times & Rush', 
      count: activeFaqs.filter((f) => f.category === 'printing_times').length,
      icon: Clock 
    },
    { 
      id: 'delivery', 
      label: 'Delivery & Shipping', 
      count: activeFaqs.filter((f) => f.category === 'delivery').length,
      icon: Truck 
    },
    { 
      id: 'artwork', 
      label: 'Artwork Requirements', 
      count: activeFaqs.filter((f) => f.category === 'artwork').length,
      icon: FileCheck2 
    },
    { 
      id: 'ordering', 
      label: 'Ordering & Pricing', 
      count: activeFaqs.filter((f) => f.category === 'ordering').length,
      icon: CreditCard 
    },
  ];

  // Filtered FAQs by category and search
  const filteredFaqs = useMemo(() => {
    return activeFaqs.filter((faq) => {
      const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = 
        !q || 
        faq.question.toLowerCase().includes(q) || 
        faq.answer.toLowerCase().includes(q) ||
        (faq.tags && faq.tags.some((t) => t.toLowerCase().includes(q)));
      return matchesCategory && matchesSearch;
    });
  }, [activeFaqs, selectedCategory, searchQuery]);

  const toggleAccordion = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'printing_times':
        return { label: 'Printing Times', bg: 'bg-amber-50 text-amber-800 border-amber-200/80', icon: Clock };
      case 'delivery':
        return { label: 'Delivery & Logistics', bg: 'bg-blue-50 text-blue-800 border-blue-200/80', icon: Truck };
      case 'artwork':
        return { label: 'Artwork Specs', bg: 'bg-emerald-50 text-emerald-800 border-emerald-200/80', icon: FileCheck2 };
      case 'ordering':
        return { label: 'Orders & Pricing', bg: 'bg-purple-50 text-purple-800 border-purple-200/80', icon: CreditCard };
      default:
        return { label: 'General', bg: 'bg-neutral-100 text-neutral-800 border-neutral-200', icon: HelpCircle };
    }
  };

  const whatsappFaqUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Hello The Paraclete Print Shop, I have a question regarding printing times, delivery, or artwork specifications.'
  )}`;

  return (
    <section id="faq-section" className="py-16 sm:py-24 bg-gradient-to-b from-white via-neutral-50/60 to-white border-t border-neutral-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200/70 text-xs font-mono font-bold text-[#D71920] uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Customer Knowledge Base</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-black text-[#151515] tracking-tight font-heading">
            Frequently Asked Questions
          </h2>

          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed max-w-2xl mx-auto">
            Everything you need to know about our printing turnaround times, nationwide delivery in Nigeria, and prepress artwork specifications.
          </p>

          {/* Quick Search Bar */}
          <div className="pt-4 max-w-xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search printing times, bleed, CMYK, dispatch rider, GIG Logistics..."
                className="w-full pl-11 pr-10 py-3 text-xs sm:text-sm bg-white border border-neutral-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#D71920]/20 focus:border-[#D71920] transition-all placeholder:text-neutral-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-600 rounded-md"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar scroll-smooth">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                  isSelected
                    ? 'bg-[#151515] text-white shadow-md'
                    : 'bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#D71920]' : 'text-neutral-500'}`} />
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  isSelected ? 'bg-neutral-800 text-neutral-200' : 'bg-neutral-100 text-neutral-600'
                }`}>
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* FAQ Accordion List */}
        <div className="max-w-4xl mx-auto space-y-3.5">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, index) => {
              const isExpanded = expandedId === faq.id;
              const badge = getCategoryBadge(faq.category);
              const BadgeIcon = badge.icon;

              return (
                <div
                  key={faq.id}
                  className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden shadow-xs hover:shadow-sm ${
                    isExpanded 
                      ? 'border-[#D71920]/40 ring-1 ring-[#D71920]/10 shadow-md' 
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  {/* Accordion Header / Trigger Button */}
                  <button
                    onClick={() => toggleAccordion(faq.id)}
                    className="w-full p-4 sm:p-5 text-left flex items-start justify-between gap-4 focus:outline-none"
                    aria-expanded={isExpanded}
                  >
                    <div className="space-y-1.5 flex-1 pr-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold font-mono border ${badge.bg}`}>
                          <BadgeIcon className="w-2.5 h-2.5" />
                          <span>{badge.label}</span>
                        </span>
                        
                        {faq.tags && faq.tags.slice(0, 2).map((tag) => (
                          <span 
                            key={tag}
                            className="text-[10px] font-mono text-neutral-400 bg-neutral-100 px-1.5 py-0.5 rounded hidden sm:inline-block"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <h3 className={`text-sm sm:text-base font-bold transition-colors font-heading ${
                        isExpanded ? 'text-[#D71920]' : 'text-neutral-900'
                      }`}>
                        {faq.question}
                      </h3>
                    </div>

                    <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center transition-transform duration-300 ${
                      isExpanded 
                        ? 'bg-red-50 text-[#D71920] rotate-180' 
                        : 'bg-neutral-100 text-neutral-500'
                    }`}>
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  {/* Accordion Answer Content */}
                  {isExpanded && (
                    <div className="px-4 pb-5 sm:px-5 sm:pb-6 pt-1 text-neutral-700 text-xs sm:text-sm leading-relaxed border-t border-neutral-100 space-y-3">
                      <p className="leading-relaxed whitespace-pre-line text-neutral-600">
                        {faq.answer}
                      </p>

                      {/* Interactive Helpfulness / Tags Footer */}
                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-[11px] text-neutral-400 border-t border-neutral-100">
                        <div className="flex items-center gap-1.5">
                          <Sparkles className="w-3 h-3 text-[#D71920]" />
                          <span>Verified Paraclete Print Specification</span>
                        </div>

                        {faq.tags && faq.tags.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1">
                            {faq.tags.map((tag) => (
                              <span key={tag} className="text-[10px] bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded font-mono">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl border border-neutral-200 p-8 space-y-3">
              <FileQuestion className="w-10 h-10 text-neutral-400 mx-auto" />
              <h4 className="text-sm font-bold text-neutral-800">No matching questions found</h4>
              <p className="text-xs text-neutral-500 max-w-md mx-auto">
                We couldn't find any FAQs matching "{searchQuery}". You can clear your search or reach out to our print desk on WhatsApp.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="px-4 py-2 text-xs font-bold text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
              >
                Reset Search Filters
              </button>
            </div>
          )}
        </div>

        {/* WhatsApp Direct Help & Custom Quote Prompt */}
        <div className="mt-12 max-w-4xl mx-auto bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Print Specialists Online</span>
            </div>
            <h3 className="text-base sm:text-lg font-black font-heading text-white">
              Still Have a Question About Your Specific Print Project?
            </h3>
            <p className="text-xs text-neutral-400 max-w-xl">
              Chat directly with our production manager for custom dimensions, bulk discounts, and rapid sample proofs.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
            <a
              href={whatsappFaqUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-5 py-3 text-xs font-bold text-white bg-[#138A43] hover:bg-[#0f6e35] rounded-xl transition-all shadow-md flex items-center justify-center gap-2 active:scale-95"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Ask on WhatsApp</span>
            </a>

            {onOpenQuoteModal && (
              <button
                onClick={onOpenQuoteModal}
                className="w-full sm:w-auto px-5 py-3 text-xs font-bold text-neutral-900 bg-white hover:bg-neutral-100 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 active:scale-95"
              >
                <span>Request Custom Quote</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

      </div>
    </section>
  );
};
