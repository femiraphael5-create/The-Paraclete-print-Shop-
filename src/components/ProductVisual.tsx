import React from 'react';
import { 
  FileText, 
  Image as ImageIcon, 
  CreditCard, 
  Flag, 
  Layers, 
  Sparkles, 
  BookOpen, 
  Heart, 
  Tag, 
  ShoppingBag, 
  Mail, 
  Printer 
} from 'lucide-react';

interface ProductVisualProps {
  imageKey: string;
  name: string;
  className?: string;
  aspect?: '16:9' | '4:3' | '1:1';
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageKey,
  name,
  className = '',
  aspect = '4:3',
}) => {
  const aspectClass = aspect === '16:9' ? 'aspect-[16/9]' : aspect === '1:1' ? 'aspect-square' : 'aspect-[4/3]';

  // If the user uploaded a custom base64 or URL image
  if (imageKey && (imageKey.startsWith('http') || imageKey.startsWith('data:image'))) {
    return (
      <div className={`relative overflow-hidden bg-stone-100 ${aspectClass} ${className}`}>
        <img
          src={imageKey}
          alt={name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
        />
      </div>
    );
  }

  // Domain-crafted print media visual presentations with print marks & realistic textures
  switch (imageKey) {
    case 'banner_flex':
    case 'banner_outdoor':
      return (
        <div className={`relative overflow-hidden bg-gradient-to-br from-slate-900 via-neutral-900 to-black text-white ${aspectClass} ${className} flex items-center justify-center p-6 border border-neutral-200/20`}>
          {/* Eyelet grommets */}
          <div className="absolute top-3 left-3 w-3 h-3 rounded-full border-2 border-amber-300 bg-neutral-900 shadow-inner flex items-center justify-center"><div className="w-1 h-1 bg-white/40 rounded-full" /></div>
          <div className="absolute top-3 right-3 w-3 h-3 rounded-full border-2 border-amber-300 bg-neutral-900 shadow-inner flex items-center justify-center"><div className="w-1 h-1 bg-white/40 rounded-full" /></div>
          <div className="absolute bottom-3 left-3 w-3 h-3 rounded-full border-2 border-amber-300 bg-neutral-900 shadow-inner flex items-center justify-center"><div className="w-1 h-1 bg-white/40 rounded-full" /></div>
          <div className="absolute bottom-3 right-3 w-3 h-3 rounded-full border-2 border-amber-300 bg-neutral-900 shadow-inner flex items-center justify-center"><div className="w-1 h-1 bg-white/40 rounded-full" /></div>
          {/* Banner canvas representation */}
          <div className="relative w-full h-full rounded border border-white/10 bg-gradient-to-r from-red-600 via-rose-600 to-red-800 p-4 flex flex-col justify-between shadow-2xl overflow-hidden">
            <div className="absolute -right-8 -top-8 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none" />
            <div className="flex justify-between items-start text-xs font-mono uppercase tracking-widest text-red-200">
              <span className="flex items-center gap-1.5"><Flag className="w-3.5 h-3.5" /> High-Res Vinyl</span>
              <span>440 GSM</span>
            </div>
            <div className="my-auto py-2">
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-black/40 text-amber-300 rounded inline-block mb-1">Heavy Duty Solvents</span>
              <h4 className="text-lg md:text-xl font-black text-white uppercase tracking-tight leading-tight drop-shadow-md">
                Outdoor Flex Banner
              </h4>
              <p className="text-xs text-white/80 line-clamp-1 mt-0.5">Vibrant Weatherproof Large-Format</p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/20 text-[10px] font-mono text-white/70">
              <div className="flex gap-1 items-center">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <span className="w-2 h-2 rounded-full bg-pink-500" />
                <span className="w-2 h-2 rounded-full bg-yellow-400" />
                <span className="w-2 h-2 rounded-full bg-white" />
              </div>
              <span>Reinforced Hem & Eyelets</span>
            </div>
          </div>
        </div>
      );

    case 'banner_rollup':
    case 'banner_exhibition':
      return (
        <div className={`relative overflow-hidden bg-neutral-900 text-white ${aspectClass} ${className} flex items-center justify-center p-4 border border-neutral-200/20`}>
          {/* Aluminum Stand Base representation */}
          <div className="relative w-36 sm:w-44 h-full bg-gradient-to-b from-neutral-800 to-neutral-900 border-x-4 border-t-2 border-neutral-400 rounded-t-sm p-3 shadow-2xl flex flex-col justify-between">
            <div className="flex items-center justify-between text-[8px] font-mono uppercase text-neutral-400 border-b border-neutral-700 pb-1">
              <span>85 x 205 cm</span>
              <span className="text-emerald-400">Anti-Curl</span>
            </div>
            <div className="my-auto text-center space-y-1">
              <div className="w-8 h-8 rounded-full bg-[#D71920]/20 border border-[#D71920] mx-auto flex items-center justify-center text-[#D71920]">
                <Layers className="w-4 h-4" />
              </div>
              <h5 className="text-xs font-black uppercase text-white tracking-wide">Roll-Up Banner</h5>
              <p className="text-[9px] text-neutral-400">Executive Exhibition Stand</p>
            </div>
            {/* Stand foot */}
            <div className="w-full bg-neutral-600 h-2.5 rounded-sm shadow-inner flex items-center justify-center">
              <div className="w-12 h-0.5 bg-neutral-400 rounded-full" />
            </div>
          </div>
          <div className="absolute bottom-1 w-48 h-1 bg-neutral-500 rounded-full shadow-lg" />
        </div>
      );

    case 'flyers_a5':
    case 'flyers_spread':
      return (
        <div className={`relative overflow-hidden bg-neutral-100 ${aspectClass} ${className} flex items-center justify-center p-6`}>
          {/* Underlying stacked flyer sheets */}
          <div className="absolute w-44 h-56 bg-neutral-300 rounded shadow-sm rotate-6 transform translate-x-2" />
          <div className="absolute w-44 h-56 bg-white/80 rounded shadow-md -rotate-3 transform -translate-x-1" />
          {/* Main top flyer */}
          <div className="relative w-44 h-56 bg-gradient-to-br from-white via-neutral-50 to-neutral-100 rounded border border-neutral-300 shadow-xl p-4 flex flex-col justify-between overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-[#D71920] rotate-45 transform translate-x-8 -translate-y-8 flex items-end justify-center pb-1 shadow-md">
              <span className="text-[7px] text-white font-bold uppercase -rotate-45">Gloss</span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-[9px] font-mono text-[#D71920] font-semibold">
                <FileText className="w-3 h-3" /> A5 Flyer
              </div>
              <div className="w-full h-12 bg-gradient-to-r from-red-600 to-rose-700 rounded p-1.5 flex flex-col justify-center text-white">
                <span className="text-[7px] font-bold uppercase tracking-wider text-red-200">Event & Promo</span>
                <span className="text-[11px] font-black leading-tight uppercase">High Impact</span>
              </div>
            </div>
            <div className="space-y-1 my-auto">
              <div className="w-full h-1.5 bg-neutral-200 rounded" />
              <div className="w-3/4 h-1.5 bg-neutral-200 rounded" />
              <div className="w-5/6 h-1.5 bg-neutral-200 rounded" />
            </div>
            <div className="pt-2 border-t border-neutral-200 flex justify-between items-center text-[8px] font-mono text-neutral-500">
              <span>Full Colour</span>
              <span className="font-bold text-neutral-800">150 GSM</span>
            </div>
          </div>
        </div>
      );

    case 'cards_business':
    case 'cards_stack':
      return (
        <div className={`relative overflow-hidden bg-neutral-900 ${aspectClass} ${className} flex items-center justify-center p-6`}>
          {/* Background card angled */}
          <div className="absolute w-60 h-36 bg-gradient-to-br from-neutral-800 to-neutral-700 rounded-lg shadow-lg rotate-12 transform translate-x-3 translate-y-2 border border-neutral-600/40" />
          {/* Top premium luxury card */}
          <div className="relative w-60 h-36 bg-gradient-to-br from-[#151515] via-neutral-900 to-[#262626] rounded-lg shadow-2xl p-4 flex flex-col justify-between border border-neutral-700 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded bg-[#D71920] flex items-center justify-center text-white text-[9px] font-black">P</div>
                <span className="text-[10px] font-bold text-white tracking-wider uppercase">The Paraclete</span>
              </div>
              <span className="text-[8px] font-mono text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded border border-amber-400/30">
                Gold Foil
              </span>
            </div>
            <div className="my-auto space-y-0.5">
              <h5 className="text-xs font-bold text-white tracking-wide">Femi Raphael</h5>
              <p className="text-[9px] text-[#D71920] font-medium">Creative Director</p>
            </div>
            <div className="flex justify-between items-center text-[8px] text-neutral-400 border-t border-neutral-800 pt-1.5">
              <span>+234 902 777 2959</span>
              <span className="text-neutral-500">350gsm Velvet Matte</span>
            </div>
          </div>
        </div>
      );

    case 'frame_picture':
    case 'frame_acrylic':
      return (
        <div className={`relative overflow-hidden bg-[#EFEFEF] ${aspectClass} ${className} flex items-center justify-center p-6`}>
          {/* Wooden / Black Picture Frame outer border */}
          <div className="relative w-48 h-56 bg-neutral-950 p-3 rounded shadow-2xl border-4 border-amber-950 flex flex-col items-center justify-center">
            {/* White mount matting */}
            <div className="w-full h-full bg-white p-2.5 rounded-sm shadow-inner flex flex-col items-center justify-center">
              {/* Photo print inner */}
              <div className="relative w-full h-full bg-gradient-to-br from-amber-600 via-red-600 to-indigo-900 rounded-sm shadow-sm flex flex-col items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-black/20" />
                <ImageIcon className="w-8 h-8 text-white/90 drop-shadow mb-1 relative z-10" />
                <span className="text-[10px] font-bold text-white uppercase tracking-wider relative z-10 drop-shadow">
                  Gallery Portrait
                </span>
                <span className="text-[8px] text-white/80 relative z-10 font-mono">
                  Museum Glass
                </span>
                {/* Gloss reflection highlight */}
                <div className="absolute -top-10 -left-10 w-24 h-48 bg-white/20 rotate-45 pointer-events-none transform" />
              </div>
            </div>
          </div>
        </div>
      );

    case 'poster_event':
      return (
        <div className={`relative overflow-hidden bg-stone-900 ${aspectClass} ${className} flex items-center justify-center p-4`}>
          <div className="relative w-44 h-56 bg-gradient-to-b from-blue-700 via-indigo-900 to-neutral-950 rounded border border-blue-400/30 shadow-2xl p-3 flex flex-col justify-between text-white overflow-hidden">
            <div className="text-[8px] font-mono tracking-widest text-blue-300 uppercase flex justify-between">
              <span>Mega Event</span>
              <span className="bg-red-600 px-1 rounded text-white font-bold">A3 / A2</span>
            </div>
            <div className="my-auto text-center space-y-1">
              <Sparkles className="w-5 h-5 text-yellow-300 mx-auto" />
              <h5 className="text-sm font-black uppercase tracking-tight leading-tight">Annual Conference & Concert</h5>
              <div className="w-12 h-0.5 bg-yellow-400 mx-auto" />
              <p className="text-[8px] text-blue-200">Full Bleed High Gloss Printing</p>
            </div>
            <div className="text-[7px] text-center font-mono text-neutral-400 border-t border-white/10 pt-1">
              Printed by The Paraclete Print Shop
            </div>
          </div>
        </div>
      );

    case 'programme_church':
      return (
        <div className={`relative overflow-hidden bg-amber-50 ${aspectClass} ${className} flex items-center justify-center p-5`}>
          {/* Folded brochure / programme */}
          <div className="relative w-44 h-56 bg-white rounded-r-md border-l-4 border-amber-600 shadow-xl p-3 flex flex-col justify-between border-y border-r border-amber-200">
            <div className="flex items-center justify-between text-amber-700">
              <BookOpen className="w-4 h-4" />
              <span className="text-[8px] font-mono font-bold uppercase tracking-wider">Programme</span>
            </div>
            <div className="text-center my-auto space-y-1">
              <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-300 mx-auto flex items-center justify-center text-amber-800">
                ✝
              </div>
              <h5 className="text-xs font-bold text-amber-950 uppercase">Order of Service</h5>
              <p className="text-[8px] text-neutral-600">Saddle-Stitched Wire Binding</p>
              <div className="text-[8px] font-mono text-amber-800 font-semibold">12-Page Booklet</div>
            </div>
            <div className="text-[7px] text-center text-neutral-400 border-t border-amber-100 pt-1">
              Commemorative Bulletins
            </div>
          </div>
        </div>
      );

    case 'wedding_invitation':
      return (
        <div className={`relative overflow-hidden bg-rose-50 ${aspectClass} ${className} flex items-center justify-center p-5`}>
          <div className="relative w-52 h-40 bg-white rounded-lg shadow-xl p-4 border border-rose-200 flex flex-col justify-between text-stone-800">
            {/* Gold foil border mockup */}
            <div className="absolute inset-1 border border-amber-400/50 rounded pointer-events-none" />
            <div className="flex justify-between items-center text-[8px] uppercase tracking-widest text-amber-600 font-serif">
              <span>Wedding Suite</span>
              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
            </div>
            <div className="text-center my-auto">
              <p className="text-[9px] font-serif italic text-stone-500">Together with their families</p>
              <h5 className="text-sm font-serif font-bold text-stone-900 tracking-wide mt-0.5">Folake & Chinedu</h5>
              <p className="text-[8px] font-mono text-amber-700 mt-1 uppercase font-semibold">Hot Foil Monogram • Pearl Card</p>
            </div>
            <div className="text-center text-[7px] text-stone-400">
              Custom Luxury Monogram Envelope
            </div>
          </div>
        </div>
      );

    case 'stickers_branded':
      return (
        <div className={`relative overflow-hidden bg-neutral-900 ${aspectClass} ${className} flex items-center justify-center p-4`}>
          <div className="grid grid-cols-2 gap-3">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-300 p-2 shadow-lg flex flex-col items-center justify-center text-center text-neutral-900 border-2 border-dashed border-neutral-800">
              <Tag className="w-4 h-4 mb-0.5 text-neutral-900" />
              <span className="text-[8px] font-black uppercase">Die-Cut</span>
              <span className="text-[6px] font-mono">Waterproof</span>
            </div>
            <div className="w-20 h-20 rounded-lg bg-gradient-to-tr from-red-600 to-rose-500 p-2 shadow-lg flex flex-col items-center justify-center text-center text-white border-2 border-dashed border-white/20">
              <Sparkles className="w-4 h-4 mb-0.5 text-white" />
              <span className="text-[8px] font-black uppercase">Product Label</span>
              <span className="text-[6px] font-mono">Gloss Vinyl</span>
            </div>
          </div>
        </div>
      );

    case 'bags_shopping':
      return (
        <div className={`relative overflow-hidden bg-stone-200 ${aspectClass} ${className} flex items-center justify-center p-5`}>
          {/* Kraft Bag representation */}
          <div className="relative w-36 h-48 bg-gradient-to-b from-[#d9be9b] to-[#c29f73] rounded-sm shadow-xl p-3 flex flex-col justify-between border border-[#a88258]">
            {/* Bag handles */}
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-16 h-8 border-4 border-stone-800 rounded-t-full pointer-events-none" />
            <div className="text-center pt-2">
              <ShoppingBag className="w-5 h-5 mx-auto text-stone-900" />
              <h5 className="text-[10px] font-black uppercase tracking-wider text-stone-900 mt-1">
                Luxury Kraft Bag
              </h5>
            </div>
            <div className="bg-stone-900/10 p-1.5 rounded text-center">
              <span className="text-[8px] font-bold text-stone-900 block">Reinforced Base</span>
              <span className="text-[7px] text-stone-700">Custom Retail Branding</span>
            </div>
          </div>
        </div>
      );

    case 'slips_compliment':
    case 'letterheads_branded':
      return (
        <div className={`relative overflow-hidden bg-neutral-100 ${aspectClass} ${className} flex items-center justify-center p-5`}>
          <div className="relative w-52 h-36 bg-white rounded shadow-md p-3 border border-neutral-300 flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-1.5">
              <div className="flex items-center gap-1.5">
                <div className="w-3.5 h-3.5 bg-[#D71920] rounded-sm flex items-center justify-center text-white text-[8px] font-bold">P</div>
                <span className="text-[9px] font-bold uppercase tracking-wider text-neutral-900">Corporate Identity</span>
              </div>
              <Mail className="w-3.5 h-3.5 text-neutral-400" />
            </div>
            <div className="space-y-1 my-auto">
              <div className="w-full h-1 bg-neutral-200 rounded" />
              <div className="w-4/5 h-1 bg-neutral-200 rounded" />
              <div className="w-3/5 h-1 bg-neutral-200 rounded" />
            </div>
            <div className="flex justify-between items-center text-[7px] font-mono text-neutral-500 border-t border-neutral-100 pt-1">
              <span>Bond Laser Paper</span>
              <span className="font-bold text-[#D71920]">Fountain-Pen Friendly</span>
            </div>
          </div>
        </div>
      );

    default:
      return (
        <div className={`relative overflow-hidden bg-gradient-to-br from-neutral-800 to-neutral-900 text-white ${aspectClass} ${className} flex flex-col items-center justify-center p-4 border border-neutral-800`}>
          <Printer className="w-8 h-8 text-[#D71920] mb-2" />
          <h5 className="text-xs font-bold text-white text-center line-clamp-1">{name}</h5>
          <span className="text-[9px] font-mono text-neutral-400 mt-1">Premium Print Product</span>
        </div>
      );
  }
};
