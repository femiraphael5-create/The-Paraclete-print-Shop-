import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Star, 
  Quote, 
  CheckCircle, 
  MapPin, 
  ArrowRight, 
  MessageCircle,
  Image as ImageIcon,
  Pause,
  Play
} from 'lucide-react';
import { Testimonial, SiteSettings } from '../types';
import { INITIAL_TESTIMONIALS } from '../data/seedData';

interface TestimonialCarouselProps {
  testimonials?: Testimonial[];
  settings: SiteSettings;
  onOpenQuoteModal: (prefillTitle?: string) => void;
  navigate: (route: string) => void;
}

const AUTO_SLIDE_MS = 5500;

const slideVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? '100%' : '-100%',
    opacity: 0,
    scale: 0.98,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: {
      x: { type: 'spring' as const, stiffness: 280, damping: 30 },
      opacity: { duration: 0.3 },
      scale: { duration: 0.3 },
    },
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? '-100%' : '100%',
    opacity: 0,
    scale: 0.98,
    transition: {
      x: { type: 'spring' as const, stiffness: 280, damping: 32 },
      opacity: { duration: 0.25 },
      scale: { duration: 0.25 },
    },
  }),
};

export const TestimonialCarousel: React.FC<TestimonialCarouselProps> = ({
  testimonials = INITIAL_TESTIMONIALS,
  settings,
  onOpenQuoteModal,
}) => {
  const activeTestimonials = testimonials.filter((t) => t.is_active !== false);
  const items = activeTestimonials.length > 0 ? activeTestimonials : INITIAL_TESTIMONIALS;
  const total = items.length;

  const [[pageIndex, direction], setPage] = useState<[number, number]>([0, 1]);
  const [isPaused, setIsPaused] = useState(false);
  const [isMarqueeHovered, setIsMarqueeHovered] = useState(false);

  const safeIndex = total > 0 ? ((pageIndex % total) + total) % total : 0;

  const paginate = useCallback(
    (newDirection: number) => {
      if (total <= 1) return;
      setPage(([prevIndex]) => [(prevIndex + newDirection + total) % total, newDirection]);
    },
    [total]
  );

  const jumpToIndex = (targetIdx: number) => {
    if (targetIdx === safeIndex || total <= 1) return;
    const dir = targetIdx > safeIndex ? 1 : -1;
    setPage([targetIdx, dir]);
  };

  // Auto-advance horizontally every 5.5 seconds unless paused
  useEffect(() => {
    if (isPaused || total <= 1) return;
    const timer = window.setInterval(() => {
      paginate(1);
    }, AUTO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, total, paginate]);

  // Keep index valid if admin deletes or hides testimonials
  useEffect(() => {
    if (pageIndex >= total && total > 0) {
      setPage([0, 1]);
    }
  }, [total, pageIndex]);

  const current = items[safeIndex] || items[0];
  const whatsappDigits = (settings.whatsapp_number || '2349027771959').replace(/\D/g, '');
  const marqueeItems = total > 1 ? [...items, ...items] : items;

  return (
    <section className="bg-neutral-900 text-white py-16 sm:py-24 relative overflow-hidden">
      {/* Background print texture accents */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-[#D71920]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-[#138A43]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#D71920] font-bold">
              <span className="w-2 h-2 rounded-full bg-[#138A43]" />
              <span>Verified Customer Feedback</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white font-heading">
              What Our Clients Say Across Nigeria
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-xl">
              Trusted by corporate brands, ministries, schools, event planners, and families for punctual, premium print finishing.
            </p>
          </div>

          {/* Carousel Controls */}
          <div className="flex items-center gap-2 self-start md:self-auto">
            {total > 1 && (
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? 'Resume auto-sliding testimonials' : 'Pause auto-sliding testimonials'}
                className="p-2.5 rounded-xl bg-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-700 transition-colors focus:outline-none cursor-pointer"
                title={isPaused ? 'Resume Auto-Slide' : 'Pause Auto-Slide'}
              >
                {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => paginate(-1)}
              aria-label="Previous testimonial"
              className="p-2.5 rounded-xl bg-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-700 transition-colors focus:outline-none cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => paginate(1)}
              aria-label="Next testimonial"
              className="p-2.5 rounded-xl bg-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-700 transition-colors focus:outline-none cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Featured Horizontal Sliding Testimonial Stage */}
        <div
          className="relative"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="relative overflow-hidden rounded-3xl bg-neutral-950/90 border border-neutral-800 shadow-2xl backdrop-blur-md">
            {/* Animated Auto-Slide Progress Bar */}
            {total > 1 && (
              <div className="h-1 w-full bg-neutral-800/80 overflow-hidden">
                {!isPaused ? (
                  <motion.div
                    key={`progress-${safeIndex}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: AUTO_SLIDE_MS / 1000, ease: 'linear' }}
                    style={{ transformOrigin: 'left center' }}
                    className="h-full bg-gradient-to-r from-[#D71920] via-rose-500 to-[#138A43]"
                  />
                ) : (
                  <div className="h-full w-1/3 bg-[#D71920]/60" />
                )}
              </div>
            )}

            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={current.id || safeIndex}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                drag={total > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60 || info.velocity.x < -300) {
                    paginate(1);
                  } else if (info.offset.x > 60 || info.velocity.x > 300) {
                    paginate(-1);
                  }
                }}
                className="p-6 sm:p-10 lg:p-12 cursor-grab active:cursor-grabbing"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  
                  {/* Left Column: Quote and Project */}
                  <div className="lg:col-span-8 space-y-6">
                    
                    {/* Rating & Project Badge */}
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-1 text-amber-400">
                        {[...Array(current.rating || 5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-amber-400" />
                        ))}
                      </div>

                      {current.category && (
                        <span className="text-[11px] font-mono text-neutral-400 bg-neutral-900 px-2.5 py-1 rounded-md border border-neutral-800">
                          {current.category}
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-md border border-emerald-800/40">
                        <CheckCircle className="w-3 h-3 text-[#138A43]" />
                        <span>Verified Project</span>
                      </span>
                    </div>

                    {/* Big Quote */}
                    <div className="relative">
                      <Quote className="w-10 h-10 text-neutral-800 absolute -top-4 -left-3 pointer-events-none opacity-40" />
                      <p className="text-base sm:text-xl text-neutral-100 font-sans leading-relaxed relative z-10 italic">
                        “{current.content}”
                      </p>
                    </div>

                    {/* Project Specs */}
                    {current.project && (
                      <div className="pt-2 text-xs text-neutral-400 font-mono">
                        <span className="text-neutral-500">Delivered Job: </span>
                        <span className="text-neutral-200 font-semibold">{current.project}</span>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Picture Section & Client Profile */}
                  <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-neutral-800 pt-6 lg:pt-0 lg:pl-8 space-y-5">
                    
                    {/* Testimonial Picture Section (Client or Delivered Finished Job Photo) */}
                    {current.image_url ? (
                      <div className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-neutral-900 border border-neutral-700/80 shadow-lg group">
                        <img
                          src={current.image_url}
                          alt={`${current.name} print delivery`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none"
                        />
                        <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 backdrop-blur-sm rounded text-[10px] font-mono text-white flex items-center gap-1">
                          <ImageIcon className="w-3 h-3 text-[#D71920]" />
                          <span>Delivered Job Photo</span>
                        </div>
                      </div>
                    ) : null}

                    {/* Client Profile Header */}
                    <div className="flex items-center gap-3.5">
                      <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-[#D71920] to-rose-600 flex items-center justify-center text-white font-black text-lg font-mono shadow-lg shrink-0">
                        {current.initials || current.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-white font-heading">
                          {current.name}
                        </h4>
                        <p className="text-xs text-[#D71920] font-medium">
                          {current.role}
                        </p>
                        {current.organization && (
                          <p className="text-xs text-neutral-400">
                            {current.organization}
                          </p>
                        )}
                      </div>
                    </div>

                    {current.location && (
                      <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                        <MapPin className="w-3.5 h-3.5 text-neutral-500" />
                        <span>{current.location}</span>
                      </div>
                    )}

                    <div className="pt-2 space-y-2">
                      <button
                        type="button"
                        onClick={() => onOpenQuoteModal(current.project)}
                        className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#D71920] hover:bg-[#b8141a] rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>Request Similar Print Job</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <a
                        href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                          `Hello The Paraclete Print Shop, I saw the client review for "${current.project || current.name}" and would like to order something similar.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2 px-4 text-xs font-medium text-emerald-400 bg-emerald-950/40 hover:bg-emerald-950/80 rounded-xl transition-all flex items-center justify-center gap-1.5 border border-emerald-800/40"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-[#138A43]" />
                        <span>Inquire on WhatsApp</span>
                      </a>
                    </div>

                  </div>

                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Slide Dots Indicator */}
          {total > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              {items.map((item, idx) => (
                <button
                  key={item.id || idx}
                  type="button"
                  onClick={() => jumpToIndex(idx)}
                  aria-label={`Go to review by ${item.name}`}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    safeIndex === idx
                      ? 'w-8 bg-[#D71920]'
                      : 'w-2 bg-neutral-700 hover:bg-neutral-500'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Continuous Horizontal Auto-Sliding Review Cards Strip (Framer Motion Marquee) */}
        {total > 1 && (
          <div
            className="mt-10 relative overflow-hidden"
            onMouseEnter={() => setIsMarqueeHovered(true)}
            onMouseLeave={() => setIsMarqueeHovered(false)}
          >
            {/* Subtle edge fade gradients */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-20 bg-gradient-to-r from-neutral-900 to-transparent z-10" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-20 bg-gradient-to-l from-neutral-900 to-transparent z-10" />

            <motion.div
              className="flex gap-4 w-max py-1"
              animate={
                isMarqueeHovered
                  ? undefined
                  : { x: ['0%', '-50%'] }
              }
              transition={{
                x: {
                  repeat: Infinity,
                  repeatType: 'loop',
                  duration: Math.max(22, total * 6),
                  ease: 'linear',
                },
              }}
            >
              {marqueeItems.map((item, idx) => {
                const originalIndex = idx % total;
                const isSelected = originalIndex === safeIndex;
                return (
                  <button
                    key={`${item.id}-${idx}`}
                    type="button"
                    onClick={() => jumpToIndex(originalIndex)}
                    className={`w-72 sm:w-80 shrink-0 text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-neutral-950 border-[#D71920]/70 shadow-lg shadow-[#D71920]/10'
                        : 'bg-neutral-950/60 border-neutral-800 hover:border-neutral-600 hover:bg-neutral-950'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {[...Array(item.rating || 5)].map((_, s) => (
                          <Star key={s} className="w-3 h-3 fill-amber-400" />
                        ))}
                      </div>
                      <span className="text-[10px] font-mono text-neutral-400 truncate max-w-[140px]">
                        {item.category || 'Verified Client'}
                      </span>
                    </div>

                    <p className="text-xs text-neutral-300 line-clamp-2 leading-relaxed italic mb-3">
                      “{item.content}”
                    </p>

                    <div className="flex items-center gap-2.5 pt-2 border-t border-neutral-800/80">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#D71920] to-rose-600 flex items-center justify-center text-white font-bold text-xs font-mono shrink-0">
                        {item.initials || item.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{item.name}</p>
                        <p className="text-[11px] text-neutral-400 truncate">
                          {item.organization || item.role}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </motion.div>
          </div>
        )}

      </div>
    </section>
  );
};
