import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, FolderGit2, Layers, X } from 'lucide-react';
import { PROJECTS_DATA, ProjectItem } from '../data/portfolioData';

export const Projects: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  return (
    <section id="projects" className="py-24 lg:py-32 bg-white border-b border-zinc-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-zinc-500 mb-3">
              Selected Work
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#09090B] text-balance">
              My Creative Projects
            </h2>
          </div>
          <p className="text-sm text-zinc-500 max-w-sm">
            Built with a modular project registry in <code className="font-mono text-xs text-zinc-700">portfolioData.ts</code> so new work can be added effortlessly.
          </p>
        </div>

        <div className="space-y-10">
          {PROJECTS_DATA.map((project, idx) => {
            const hasImgError = imgErrors[project.id];
            return (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="group rounded-2xl bg-[#FAFAFA] border border-zinc-200/90 overflow-hidden transition-shadow duration-200 hover:shadow-xl"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  {/* Thumbnail Column */}
                  <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[360px] bg-zinc-200 overflow-hidden">
                    {!hasImgError ? (
                      <img
                        src={project.thumbnail}
                        alt={project.thumbnailAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setImgErrors((prev) => ({ ...prev, [project.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-white p-10 text-center">
                        <Layers className="w-10 h-10 mb-3 text-zinc-400" />
                        <p className="font-display text-2xl font-semibold">{project.name}</p>
                        <p className="text-sm text-zinc-400 mt-1">{project.subtitle}</p>
                      </div>
                    )}
                  </div>

                  {/* Content Column */}
                  <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between bg-white">
                    <div>
                      <p className="text-xs font-medium text-zinc-500 tracking-wide">
                        {project.subtitle}
                      </p>

                      <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#09090B] mt-3">
                        {project.name}
                      </h3>

                      <p className="mt-4 text-base text-zinc-600 leading-relaxed">
                        {project.description}
                      </p>

                      {/* Unboxed technology metadata with typographic separators */}
                      <div className="mt-6 pt-5 border-t border-zinc-200/80">
                        <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
                          Focus &amp; Craft
                        </p>
                        <p className="text-sm text-zinc-700 leading-relaxed">
                          {project.technologies.join(' · ')}
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-zinc-200/80">
                      <div className="flex flex-wrap items-center gap-3">
                        {project.liveUrl ? (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#09090B] text-white text-sm font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>View Project</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#09090B] text-white text-sm font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>View Project</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        )}

                        {project.githubUrl ? (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-300 bg-white text-[#09090B] text-sm font-medium hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0"
                          >
                            <FolderGit2 className="w-4 h-4" />
                            <span>GitHub Source Code</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-300 bg-white text-[#09090B] text-sm font-medium hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <FolderGit2 className="w-4 h-4" />
                            <span>GitHub Source Code</span>
                          </button>
                        )}
                      </div>

                      <p className="mt-3 text-xs text-zinc-500">{project.statusNote}</p>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Honest Concept / URL Configuration Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedProject(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-lg w-full p-7 sm:p-8 border border-zinc-200 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-widest">
                    Project Concept Brief
                  </p>
                  <h3
                    id="project-modal-title"
                    className="font-display text-2xl font-bold text-[#09090B] mt-1"
                  >
                    {selectedProject.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project details"
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-zinc-500 hover:text-[#09090B] hover:bg-zinc-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="mt-4 text-sm text-zinc-700 leading-relaxed">
                {selectedProject.description}
              </p>

              <div className="mt-6 p-4 rounded-xl bg-[#F5F5F7] border border-zinc-200/80 text-xs text-zinc-600 leading-relaxed">
                <p className="font-semibold text-[#09090B] mb-1">
                  Live URL &amp; Repository Placeholder
                </p>
                <p>
                  No live deployment or GitHub repository URL has been linked yet. To attach
                  your URLs without editing layout code, update{' '}
                  <code className="font-mono text-[#09090B]">liveUrl</code> and{' '}
                  <code className="font-mono text-[#09090B]">githubUrl</code> for{' '}
                  <span className="font-medium text-[#09090B]">{selectedProject.name}</span> in{' '}
                  <code className="font-mono text-[#09090B]">src/data/portfolioData.ts</code>.
                </p>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="px-5 py-2.5 rounded-xl bg-[#09090B] text-white text-sm font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
