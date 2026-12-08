import React, { useState, useMemo } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  MessageCircle, 
  Calendar, 
  Tag, 
  ExternalLink,
  Layers,
  ChevronRight
} from 'lucide-react';
import { RecentProject, SiteSettings } from '../types';
import { ProductVisual } from './ProductVisual';

interface RecentProjectsSectionProps {
  projects: RecentProject[];
  settings: SiteSettings;
  onOpenQuoteModal: (prefillTitle?: string) => void;
  navigate: (route: string) => void;
}

export const RecentProjectsSection: React.FC<RecentProjectsSectionProps> = ({
  projects,
  settings,
  onOpenQuoteModal,
  navigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Categories list derived from projects
  const categories = useMemo(() => {
    const cats = new Set<string>();
    cats.add('All');
    projects.forEach((p) => {
      if (p.category) cats.add(p.category);
    });
    return Array.from(cats);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <section className="py-16 sm:py-24 bg-neutral-50/70 border-t border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#D71920] font-bold">
              <Sparkles className="w-3.5 h-3.5 text-[#D71920]" />
              <span>Real Deliveries & Production Proof</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-[#151515] font-heading">
              Recent Print Projects Gallery
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl leading-relaxed">
              Explore authentic print jobs crafted and dispatched from our production lab for corporate clients, religious bodies, event hosts, and individuals across Nigeria.
            </p>
          </div>

          <button
            onClick={() => onOpenQuoteModal()}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#D71920] hover:bg-[#b8141a] rounded-xl shadow-sm transition-all self-start md:self-auto shrink-0 active:scale-95"
          >
            <span>Request Your Custom Print Job</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-[#151515] text-white shadow-sm'
                  : 'bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="group bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Visual Image / Artwork */}
                <div className="relative overflow-hidden aspect-[4/3] bg-neutral-100">
                  {project.image_path.startsWith('http') || project.image_path.startsWith('data:') ? (
                    <img
                      src={project.image_path}
                      alt={project.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <ProductVisual
                      imageKey={project.image_path}
                      name={project.title}
                      aspect="4:3"
                      className="group-hover:scale-105 transition-transform duration-500"
                    />
                  )}

                  {/* Category Pill Tag */}
                  <div className="absolute top-2.5 left-2.5">
                    <span className="px-2.5 py-1 bg-black/80 backdrop-blur-md text-white text-[10px] font-mono font-semibold rounded-md border border-white/10 uppercase tracking-wide">
                      {project.category}
                    </span>
                  </div>

                  {/* Date Badge */}
                  <div className="absolute bottom-2.5 right-2.5">
                    <span className="px-2 py-0.5 bg-white/90 text-neutral-900 text-[10px] font-mono font-medium rounded shadow-sm flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-neutral-500" />
                      {project.completion_date}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 space-y-2.5">
                  {project.client_name && (
                    <p className="text-[11px] font-mono text-[#D71920] font-bold uppercase tracking-wider line-clamp-1">
                      {project.client_name}
                    </p>
                  )}

                  <h3 className="text-sm font-bold text-neutral-900 font-heading leading-snug group-hover:text-[#D71920] transition-colors line-clamp-2">
                    {project.title}
                  </h3>

                  <p className="text-xs text-neutral-600 leading-relaxed line-clamp-3">
                    {project.description}
                  </p>

                  {/* Specs Tag */}
                  {project.specs && (
                    <div className="pt-1">
                      <span className="text-[10px] font-mono text-neutral-500 bg-neutral-100 px-2 py-1 rounded inline-block">
                        {project.specs}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-5 pt-0 border-t border-neutral-100 mt-3 grid grid-cols-2 gap-2">
                <button
                  onClick={() => onOpenQuoteModal(project.title)}
                  className="py-2 px-2.5 text-[11px] font-semibold text-neutral-800 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors text-center"
                >
                  Quote Similar
                </button>

                <a
                  href={`https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(
                    `Hello The Paraclete Print Shop, I saw your recent project "${project.title}" and would like to order a similar print job.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-2.5 text-[11px] font-semibold text-white bg-[#138A43] hover:bg-[#0f6e35] rounded-lg transition-colors flex items-center justify-center gap-1 text-center"
                >
                  <MessageCircle className="w-3 h-3 fill-white" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Trust Banner */}
        <div className="p-6 rounded-2xl bg-white border border-neutral-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-neutral-900 font-heading">
              Have a custom print specification not listed here?
            </h4>
            <p className="text-xs text-neutral-600">
              We offer bespoke printing for weddings, corporate galas, political campaigns, and schools across all 36 Nigerian states.
            </p>
          </div>
          <button
            onClick={() => onOpenQuoteModal()}
            className="px-5 py-2.5 text-xs font-bold text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-xl whitespace-nowrap shrink-0 transition-colors"
          >
            Request Quotation
          </button>
        </div>

      </div>
    </section>
  );
};
