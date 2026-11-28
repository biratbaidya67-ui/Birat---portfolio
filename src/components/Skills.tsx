import React from 'react';
import { motion } from 'motion/react';
import { Code2, Cpu, Film, Globe, Layers, PenTool } from 'lucide-react';
import { SKILLS_DATA, SkillItem } from '../data/portfolioData';

const ICON_MAP: Record<SkillItem['iconKey'], React.ComponentType<{ className?: string }>> = {
  html: Code2,
  css: Layers,
  web: Globe,
  ai: Cpu,
  design: PenTool,
  video: Film,
};

export const Skills: React.FC = () => {
  return (
    <section
      id="skills"
      className="py-24 lg:py-32 bg-[#F5F5F7] border-b border-zinc-200/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-zinc-500 mb-3">
            Core Disciplines
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#09090B] text-balance">
            Skills and Expertise
          </h2>
          <p className="mt-4 text-base text-zinc-600 leading-relaxed">
            A focused blend of web engineering, visual design, artificial intelligence,
            and motion storytelling—crafted without clutter.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SKILLS_DATA.map((skill, idx) => {
            const Icon = ICON_MAP[skill.iconKey];
            return (
              <motion.article
                key={skill.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -4 }}
                className="group bg-white rounded-2xl p-7 border border-zinc-200/80 transition-shadow duration-200 hover:shadow-lg"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-11 h-11 rounded-xl bg-[#F4F4F5] group-hover:bg-[#09090B] text-[#09090B] group-hover:text-white flex items-center justify-center transition-colors duration-200">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs text-zinc-400 font-medium">
                    {skill.discipline}
                  </span>
                </div>

                <h3 className="font-display text-xl font-semibold text-[#09090B] tracking-tight">
                  {skill.name}
                </h3>

                <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
                  {skill.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
