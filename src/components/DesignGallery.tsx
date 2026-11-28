import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import {
  DESIGN_CATEGORIES,
  DESIGN_GALLERY_DATA,
  DesignCategory,
  DesignWorkItem,
} from '../data/portfolioData';
import { DesignVisual } from './DesignVisual';

export const DesignGallery: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<DesignCategory>('All');
  const [lightboxItem, setLightboxItem] = useState<DesignWorkItem | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const filteredItems =
    activeCategory === 'All'
      ? DESIGN_GALLERY_DATA
      : DESIGN_GALLERY_DATA.filter((item) => item.category === activeCategory);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
      } else if (e.key === 'ArrowRight') {
        const idx = filteredItems.findIndex((i) => i.id === lightboxItem.id);
        if (idx >= 0 && filteredItems.length > 1) {
          setLightboxItem(filteredItems[(idx + 1) % filteredItems.length]);
        }
      } else if (e.key === 'ArrowLeft') {
        const idx = filteredItems.findIndex((i) => i.id === lightboxItem.id);
        if (idx >= 0 && filteredItems.length > 1) {
          setLightboxItem(
            filteredItems[(idx - 1 + filteredItems.length) % filteredItems.length]
          );
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxItem, filteredItems]);

  const navigateLightbox = (dir: -1 | 1) => {
    if (!lightboxItem || filteredItems.length <= 1) return;
    const idx = filteredItems.findIndex((i) => i.id === lightboxItem.id);
    const nextIdx = (idx + dir + filteredItems.length) % filteredItems.length;
    setLightboxItem(filteredItems[nextIdx]);
  };

  return (
    <section
      id="designs"
      className="py-24 lg:py-32 bg-[#F5F5F7] border-b border-zinc-200/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-zinc-500 mb-3">
              Visual Identity &amp; Direction
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#09090B] text-balance">
              Graphic Design Portfolio
            </h2>
          </div>
          <p className="text-sm text-zinc-600 max-w-md">
            Curated explorations across brand systems, posters, typography, and digital
            campaigns. Select any piece to inspect in fullscreen.
          </p>
        </div>

        {/* Category Filter Segmented Controls */}
        <div
          role="tablist"
          aria-label="Design category filters"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-zinc-200/70 rounded-xl w-fit mb-10"
        >
          {DESIGN_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#09090B] shadow-sm'
                    : 'text-zinc-600 hover:text-[#09090B]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Design Gallery Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => {
              const hasImgError = imgErrors[item.id];
              return (
                <motion.article
                  layout
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="group bg-white rounded-2xl border border-zinc-200/80 overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-lg"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B]"
                    aria-label={`Open ${item.title} in lightbox`}
                  >
                    {item.image && !hasImgError ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setImgErrors((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <DesignVisual
                        variant={item.svgVariant ?? 'logo-grid'}
                        className="transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    )}

                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-200 flex items-end justify-end p-4">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 w-9 h-9 rounded-lg bg-white/90 text-[#09090B] flex items-center justify-center shadow-sm">
                        <Expand className="w-4 h-4" />
                      </span>
                    </div>
                  </button>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-zinc-500">
                        {item.category} · {item.year}
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#09090B] mt-1.5">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full bg-[#111114] text-white rounded-2xl border border-white/10 overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12"
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close lightbox"
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center border border-white/15 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="lg:col-span-8 bg-black flex items-center justify-center min-h-[300px] sm:min-h-[460px] max-h-[75vh]">
                {lightboxItem.image && !imgErrors[lightboxItem.id] ? (
                  <img
                    src={lightboxItem.image}
                    alt={lightboxItem.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain max-h-[75vh]"
                  />
                ) : (
                  <div className="w-full h-full min-h-[360px]">
                    <DesignVisual variant={lightboxItem.svgVariant ?? 'logo-grid'} />
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 p-7 sm:p-8 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/10">
                <div>
                  <p className="text-xs text-zinc-400">
                    {lightboxItem.category} · {lightboxItem.year}
                  </p>
                  <h3
                    id="lightbox-title"
                    className="font-display text-2xl font-bold text-white mt-2"
                  >
                    {lightboxItem.title}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    {lightboxItem.clientOrConcept}
                  </p>
                  <p className="mt-5 text-sm text-zinc-300 leading-relaxed">
                    {lightboxItem.description}
                  </p>
                </div>

                {filteredItems.length > 1 && (
                  <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => navigateLightbox(-1)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateLightbox(1)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
