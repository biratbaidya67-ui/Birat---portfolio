import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface DeploymentGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const DeploymentGuideModal: React.FC<DeploymentGuideModalProps> = ({
  open,
  onClose,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="deploy-guide-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-7 sm:p-8 border border-zinc-200 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-zinc-200">
              <div>
                <p className="text-xs text-zinc-500 uppercase tracking-widest">
                  Free Hosting &amp; Publishing
                </p>
                <h3
                  id="deploy-guide-title"
                  className="font-display text-2xl font-bold text-[#09090B] mt-1"
                >
                  Deploy BIRAT for Free
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close deployment guide"
                className="w-10 h-10 rounded-lg flex items-center justify-center text-zinc-500 hover:text-[#09090B] hover:bg-zinc-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-6 space-y-6 text-sm text-zinc-700 leading-relaxed">
              <div>
                <h4 className="font-display font-semibold text-[#09090B] text-base">
                  1. Connect to GitHub
                </h4>
                <p className="mt-1.5">
                  Export or push this project to a GitHub repository. All portfolio
                  configuration files (<code className="font-mono text-xs">vercel.json</code>,{' '}
                  <code className="font-mono text-xs">netlify.toml</code>,{' '}
                  <code className="font-mono text-xs">package.json</code>) are already
                  included.
                </p>
              </div>

              <div>
                <h4 className="font-display font-semibold text-[#09090B] text-base">
                  2. Publish on Free Platforms (Free Subdomain Included)
                </h4>
                <ul className="mt-2 space-y-2 list-disc pl-5">
                  <li>
                    <strong>Vercel (Free Hobby Plan):</strong> Import your GitHub repo in
                    Vercel. Build command: <code className="font-mono text-xs">npm run build</code>,
                    Output directory: <code className="font-mono text-xs">dist</code>. You get
                    a free <code className="font-mono text-xs">*.vercel.app</code> subdomain.
                  </li>
                  <li>
                    <strong>Netlify (Free Starter Plan):</strong> Connect your GitHub repo.
                    <code className="font-mono text-xs">netlify.toml</code> configures{' '}
                    <code className="font-mono text-xs">npm run build</code> and{' '}
                    <code className="font-mono text-xs">dist</code> automatically on a free{' '}
                    <code className="font-mono text-xs">*.netlify.app</code> subdomain.
                  </li>
                  <li>
                    <strong>GitHub Pages:</strong> Run{' '}
                    <code className="font-mono text-xs">npm run build</code> (with{' '}
                    <code className="font-mono text-xs">base: &apos;./&apos;</code> if hosted
                    under a repo subpath) and publish the <code className="font-mono text-xs">dist</code>{' '}
                    folder via GitHub Actions on <code className="font-mono text-xs">*.github.io</code>.
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-display font-semibold text-[#09090B] text-base">
                  3. Updating Your Portfolio &amp; Contact Form
                </h4>
                <p className="mt-1.5">
                  Edit <code className="font-mono text-xs">src/data/portfolioData.ts</code> to
                  add new projects, design items, YouTube links, social links, or a free
                  Formspree/Web3Forms endpoint (<code className="font-mono text-xs">staticFormEndpoint</code>).
                  Push your commit to GitHub and your live site rebuilds automatically.
                </p>
              </div>

              <p className="text-xs text-zinc-500 pt-3 border-t border-zinc-200">
                Note: Free hosting plans provide a free platform subdomain. Registering a
                custom top-level domain (such as <code className="font-mono">.com</code>) is a
                separate paid registration through a domain registrar.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
