import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExternalLink, Film, Play, X } from 'lucide-react';
import { VIDEO_GALLERY_DATA, VideoWorkItem } from '../data/portfolioData';
import { DesignVisual } from './DesignVisual';

function getYoutubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '');
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (parsed.pathname.startsWith('/embed/')) return url;
    }
  } catch {
    return null;
  }
  return null;
}

export const VideoGallery: React.FC = () => {
  const [activeVideo, setActiveVideo] = useState<VideoWorkItem | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  return (
    <section
      id="video-editing"
      className="py-24 lg:py-32 bg-white border-b border-zinc-200/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-zinc-500 mb-3">
              Motion &amp; Post-Production
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#09090B] text-balance">
              Video Editing Portfolio
            </h2>
          </div>
          <p className="text-sm text-zinc-600 max-w-md">
            Editorial cuts, pacing studies, and visual narratives. Add YouTube links in{' '}
            <code className="font-mono text-xs text-zinc-800">VIDEO_GALLERY_DATA</code>{' '}
            to publish directly to this showcase.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {VIDEO_GALLERY_DATA.map((video, idx) => {
            const hasImgError = imgErrors[video.id];
            return (
              <motion.article
                key={video.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group rounded-2xl bg-[#FAFAFA] border border-zinc-200/90 overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-lg"
              >
                <div className="relative aspect-video bg-zinc-900 overflow-hidden">
                  {video.thumbnail && !hasImgError ? (
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImgErrors((prev) => ({ ...prev, [video.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <DesignVisual
                      variant={video.svgVariant ?? 'showreel-motion'}
                      className="transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
                  />

                  <button
                    type="button"
                    onClick={() => setActiveVideo(video)}
                    aria-label={`Preview ${video.title}`}
                    className="absolute inset-0 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span className="w-14 h-14 rounded-full bg-white/95 text-[#09090B] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </span>
                  </button>

                  <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white/90">
                    <span>{video.format}</span>
                    <span className="font-mono tabular-nums">{video.duration}</span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between bg-white">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#09090B]">
                      {video.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-zinc-600 leading-relaxed">
                      {video.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-zinc-200/80 flex items-center justify-between gap-3">
                    <span className="text-xs text-zinc-500 truncate">
                      {video.tools.join(' · ')}
                    </span>

                    {video.youtubeUrl ? (
                      <a
                        href={video.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#09090B] hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>Watch on YouTube</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveVideo(video)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#09090B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Details</span>
                        <Film className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Video Player / Honest Placeholder Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveVideo(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="video-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#111114] text-white rounded-2xl max-w-3xl w-full border border-white/15 overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <div>
                  <p className="text-xs text-zinc-400">{activeVideo.format}</p>
                  <h3
                    id="video-modal-title"
                    className="font-display text-lg font-semibold text-white"
                  >
                    {activeVideo.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  aria-label="Close video modal"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {activeVideo.youtubeUrl && getYoutubeEmbedUrl(activeVideo.youtubeUrl) ? (
                <div className="aspect-video bg-black">
                  <iframe
                    src={getYoutubeEmbedUrl(activeVideo.youtubeUrl)!}
                    title={activeVideo.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="p-8 sm:p-10 bg-zinc-950 flex flex-col items-center text-center">
                  <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mb-4">
                    <Film className="w-6 h-6 text-white" />
                  </div>
                  <p className="font-display text-xl font-semibold text-white">
                    YouTube Link Placeholder
                  </p>
                  <p className="mt-2 text-sm text-zinc-400 max-w-md leading-relaxed">
                    No public YouTube video URL has been attached to this edit yet. Paste
                    your real YouTube watch URL into{' '}
                    <code className="font-mono text-zinc-200">youtubeUrl</code> in{' '}
                    <code className="font-mono text-zinc-200">src/data/portfolioData.ts</code>{' '}
                    to embed and stream it here.
                  </p>
                </div>
              )}

              <div className="px-6 py-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-400">
                <span>{activeVideo.tools.join(' · ')}</span>
                {activeVideo.youtubeUrl && (
                  <a
                    href={activeVideo.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-white font-medium hover:underline"
                  >
                    <span>Open on YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
