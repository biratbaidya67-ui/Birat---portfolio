import React, { useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { NAV_ITEMS } from './Navbar';
import { PORTFOLIO_CONFIG, SOCIAL_LINKS } from '../data/portfolioData';
import { DeploymentGuideModal } from './DeploymentGuideModal';

export const Footer: React.FC = () => {
  const [guideOpen, setGuideOpen] = useState(false);
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const configuredSocials = SOCIAL_LINKS.filter((s) => Boolean(s.url));

  return (
    <footer className="bg-[#09090B] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-10 pb-12 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-3">
              <img
                src={PORTFOLIO_CONFIG.brandLogo}
                alt="BIRAT Logo"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-white/15 shrink-0"
              />
              <span className="font-display text-2xl font-bold tracking-[0.24em] text-white">
                {PORTFOLIO_CONFIG.brandName}
              </span>
            </div>
            <p className="mt-3 text-sm text-zinc-300">
              Designed &amp; Created by {PORTFOLIO_CONFIG.fullName}
            </p>
            <a
              href={`mailto:${PORTFOLIO_CONFIG.email}`}
              className="mt-2 inline-block text-sm text-zinc-400 hover:text-white transition-colors"
            >
              {PORTFOLIO_CONFIG.email}
            </a>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3 items-center">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="text-xs font-medium text-zinc-400 hover:text-white transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-zinc-400">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="tabular-nums">
              © {currentYear} {PORTFOLIO_CONFIG.brandName}. All rights reserved.
            </span>

            {configuredSocials.length > 0 && (
              <div className="flex items-center gap-4">
                {configuredSocials.map((social) => (
                  <a
                    key={social.platform}
                    href={social.url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    {social.platform}
                  </a>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="text-zinc-300 hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Free Publishing &amp; Deployment Guide
            </button>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Back to Top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <DeploymentGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </footer>
  );
};
