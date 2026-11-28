import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight, ArrowRight, User } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../data/portfolioData';

export const Hero: React.FC = () => {
  const [imgError, setImgError] = useState(false);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#FAFAFA] via-[#F5F5F7] to-[#FAFAFA] pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-zinc-200/70"
    >
      {/* Subtle architectural ambient gradient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-1/4 w-[520px] h-[520px] rounded-full bg-gradient-to-br from-zinc-200/70 via-zinc-100/40 to-transparent blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/6 w-[420px] h-[420px] rounded-full bg-gradient-to-tr from-zinc-200/50 to-transparent blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Typographic Hero Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between py-2"
          >
            <div>
              <p className="text-xs font-medium tracking-[0.22em] text-zinc-500 mb-5">
                HELLO, WELCOME TO MY WORLD
              </p>

              <p className="font-serif text-2xl sm:text-3xl text-zinc-700 mb-3">
                Hi, I&apos;m Birat.
              </p>

              <h1 className="font-display text-4xl sm:text-5xl xl:text-[62px] font-bold tracking-tight text-[#09090B] leading-[1.06] text-balance max-w-2xl">
                Creating Digital Experiences That Inspire.
              </h1>

              <p className="mt-6 text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
                I&apos;m a Web Developer, Graphic Designer, AI Creator and Video Editor. I
                transform ideas into creative digital experiences through technology,
                innovation and creativity.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#09090B] text-white text-sm font-medium hover:bg-zinc-800 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] focus-visible:ring-offset-2"
              >
                <span>Explore My Work</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('contact')}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-white border border-zinc-300 text-[#09090B] text-sm font-medium hover:bg-zinc-100 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] focus-visible:ring-offset-2"
              >
                <span>Contact Me</span>
                <ArrowDownRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          {/* Right Portrait Showcase Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex"
          >
            <div className="relative w-full rounded-2xl overflow-hidden bg-[#050505] border border-zinc-200/80 shadow-xl flex flex-col justify-between">
              <div className="relative flex-1 flex items-center justify-center p-4 sm:p-5 bg-[#050505]">
                {!imgError ? (
                  <img
                    src={PORTFOLIO_CONFIG.heroPortrait}
                    alt="Birat Sukla Baidya — Creative Technologist and Designer"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full max-h-[440px] aspect-square object-contain rounded-xl"
                  />
                ) : (
                  <div className="w-full min-h-[360px] flex flex-col items-center justify-center bg-gradient-to-b from-zinc-800 to-zinc-950 text-zinc-300 p-8 text-center">
                    <User className="w-12 h-12 mb-4 text-zinc-500" />
                    <p className="font-display text-xl font-semibold text-white">
                      {PORTFOLIO_CONFIG.fullName}
                    </p>
                    <p className="text-sm text-zinc-400 mt-1">BIRAT Studio Portrait</p>
                  </div>
                )}
              </div>

              <div className="px-6 py-4 border-t border-white/10 bg-[#09090B] flex items-center justify-between text-white">
                <div>
                  <p className="text-[11px] tracking-[0.18em] uppercase text-zinc-400">
                    Official Portfolio
                  </p>
                  <p className="font-display text-base font-semibold mt-0.5">
                    {PORTFOLIO_CONFIG.fullName}
                  </p>
                </div>
                <span className="text-xs font-medium tracking-[0.18em] text-zinc-300">
                  BIRAT
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-width 4-column discipline strip below the hero split */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 pt-8 border-t border-zinc-200/80 grid grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <div>
            <p className="text-xs text-zinc-500">01 · Engineering</p>
            <p className="font-display text-base font-semibold text-[#09090B] mt-1">
              Web Developer
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">02 · Visual Craft</p>
            <p className="font-display text-base font-semibold text-[#09090B] mt-1">
              Graphic Designer
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">03 · Emerging Tech</p>
            <p className="font-display text-base font-semibold text-[#09090B] mt-1">
              AI Creator
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">04 · Film &amp; Cut</p>
            <p className="font-display text-base font-semibold text-[#09090B] mt-1">
              Video Editor
            </p>
          </div>
        </motion.div>
      </div>

      {/* Subtle architectural marquee ribbon */}
      <div
        aria-hidden="true"
        className="mt-16 border-t border-b border-zinc-200/80 bg-white/60 py-3 overflow-hidden"
      >
        <div className="animate-marquee text-xs tracking-[0.24em] uppercase text-zinc-400">
          {Array.from({ length: 6 }).map((_, idx) => (
            <span key={idx} className="mx-6 whitespace-nowrap">
              BIRAT · WEB DEVELOPMENT · GRAPHIC DESIGN · AI CREATIVITY · VIDEO EDITING · ASCEND STUDIO
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
