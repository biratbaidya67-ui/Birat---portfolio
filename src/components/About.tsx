import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../data/portfolioData';

export const About: React.FC = () => {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="about" className="py-24 lg:py-32 bg-white border-b border-zinc-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Portrait Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex"
          >
            <div className="relative w-full rounded-2xl overflow-hidden bg-[#050505] border border-zinc-200 flex items-center justify-center p-4 sm:p-6">
              {!imgError ? (
                <img
                  src={PORTFOLIO_CONFIG.aboutPortrait}
                  alt="Portrait of Birat Sukla Baidya"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full aspect-square object-contain rounded-xl"
                />
              ) : (
                <div className="w-full min-h-[340px] flex flex-col items-center justify-center p-8 text-center text-zinc-300">
                  <User className="w-10 h-10 mb-3 text-zinc-400" />
                  <p className="font-display font-semibold text-white">
                    {PORTFOLIO_CONFIG.fullName}
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Editorial Story Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between"
          >
            <div>
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-zinc-500 mb-3">
                Personal Introduction
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#09090B] text-balance">
                About Me
              </h2>

              <p className="mt-6 text-lg text-zinc-700 leading-relaxed max-w-2xl">
                I&apos;m a creative digital enthusiast passionate about web development,
                graphic design, artificial intelligence and video editing. I love
                transforming ideas into visually appealing, useful and innovative digital
                experiences. My goal is to combine creativity and technology to build
                meaningful digital solutions.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-8 pt-8 border-t border-zinc-200">
              <div>
                <h3 className="font-display text-sm font-semibold text-[#09090B]">
                  Professional Interests
                </h3>
                <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
                  Clean front-end engineering, brand identity systems, practical AI workflows,
                  and editorial visual storytelling.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-[#09090B]">
                  Creative Vision
                </h3>
                <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
                  Stripping away visual noise so typography, spatial balance, and interactive
                  clarity speak effortlessly.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-[#09090B]">
                  Technology &amp; Innovation
                </h3>
                <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
                  Using modern web platforms and AI tools as creative instruments for
                  education, communication, and real-world utility.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
