import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PORTFOLIO_CONFIG } from '../data/portfolioData';

export const LoadingScreen: React.FC = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timeout = window.setTimeout(() => setVisible(false), prefersReduced ? 120 : 850);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-[100] bg-[#09090B] text-white flex flex-col items-center justify-center pointer-events-none"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-3"
          >
            <img
              src={PORTFOLIO_CONFIG.brandLogo}
              alt="BIRAT Logo"
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-full object-cover border border-white/20 shadow-lg"
            />
            <span className="font-display text-3xl sm:text-4xl font-semibold tracking-[0.28em]">
              BIRAT
            </span>
            <span className="text-xs tracking-[0.24em] uppercase text-zinc-400">
              Birat Sukla Baidya
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
