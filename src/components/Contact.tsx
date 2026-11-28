import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Instagram,
  Linkedin,
  Mail,
  Send,
  Youtube,
} from 'lucide-react';
import { PORTFOLIO_CONFIG, SOCIAL_LINKS, SocialLinkConfig } from '../data/portfolioData';

const SOCIAL_ICON_MAP: Record<
  SocialLinkConfig['platform'],
  React.ComponentType<{ className?: string }>
> = {
  Instagram,
  LinkedIn: Linkedin,
  GitHub: Github,
  YouTube: Youtube,
};

export const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<
    | { type: 'idle' }
    | { type: 'sent'; detail: string }
    | { type: 'fallback'; detail: string; mailtoUrl: string }
    | { type: 'error'; detail: string }
  >({ type: 'idle' });

  const buildMailtoUrl = () => {
    const sub = encodeURIComponent(subject.trim() || 'Portfolio Inquiry for BIRAT');
    const body = encodeURIComponent(
      `Name: ${name.trim() || 'Visitor'}\nEmail: ${email.trim() || 'Not provided'}\n\n${message.trim()}`
    );
    return `mailto:${PORTFOLIO_CONFIG.email}?subject=${sub}&body=${body}`;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_CONFIG.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked in restricted iframe fallback
      setCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setSubmitState({ type: 'error', detail: 'Please complete all fields before sending.' });
      return;
    }

    setSubmitting(true);
    setSubmitState({ type: 'idle' });

    const endpoint = PORTFOLIO_CONFIG.staticFormEndpoint || '/api/contact';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setSubmitState({
          type: 'fallback',
          detail:
            'No email submission backend is active on this static deployment. Use the direct email draft button below, or configure Formspree/Web3Forms in portfolioData.ts (staticFormEndpoint) or CONTACT_WEBHOOK_URL on the server.',
          mailtoUrl: buildMailtoUrl(),
        });
        return;
      }

      const data = (await res.json()) as {
        ok?: boolean;
        configured?: boolean;
        error?: string;
        mailtoUrl?: string;
      };

      if (res.ok && data.ok) {
        setSubmitState({
          type: 'sent',
          detail: 'Your message was delivered via the configured contact service.',
        });
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      } else if (data.configured === false) {
        setSubmitState({
          type: 'fallback',
          detail:
            'Direct form delivery is not configured yet (CONTACT_WEBHOOK_URL is unset). Open your pre-filled email draft below, or configure Formspree/Web3Forms in portfolioData.ts.',
          mailtoUrl: data.mailtoUrl || buildMailtoUrl(),
        });
      } else {
        setSubmitState({
          type: 'error',
          detail: data.error || 'Could not deliver message.',
        });
      }
    } catch {
      setSubmitState({
        type: 'fallback',
        detail:
          'Unable to reach the form endpoint. Use your email client via the button below to send directly to Birat.',
        mailtoUrl: buildMailtoUrl(),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 lg:py-32 bg-[#F5F5F7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Direct Info Column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-zinc-500 mb-3">
              Get In Touch
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#09090B] leading-[1.1] text-balance">
              Let&apos;s Create Something Amazing Together.
            </h2>

            <p className="mt-5 text-base text-zinc-600 leading-relaxed">
              Have a project idea, creative collaboration, or inquiry? Reach out directly by
              email or send a message using the form.
            </p>

            {/* Email Actions */}
            <div className="mt-8 p-6 rounded-2xl bg-white border border-zinc-200/90">
              <p className="text-xs text-zinc-500 uppercase tracking-wider">Direct Email</p>
              <p className="font-display text-lg font-semibold text-[#09090B] mt-1 break-all">
                {PORTFOLIO_CONFIG.email}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={`mailto:${PORTFOLIO_CONFIG.email}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#09090B] text-white text-xs font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap"
                >
                  <Mail className="w-4 h-4" />
                  <span>Email Contact</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-[#09090B] text-xs font-medium hover:bg-zinc-100 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Social Media Slots */}
            <div className="mt-8">
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-3">
                Social Channels
              </p>
              <div className="grid grid-cols-2 gap-3">
                {SOCIAL_LINKS.map((item) => {
                  const Icon = SOCIAL_ICON_MAP[item.platform];
                  if (item.url) {
                    return (
                      <a
                        key={item.platform}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-zinc-200/90 hover:border-zinc-400 transition-colors text-sm font-medium text-[#09090B]"
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4 text-zinc-600" />
                          <span>{item.platform}</span>
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-zinc-400" />
                      </a>
                    );
                  }
                  return (
                    <div
                      key={item.platform}
                      title="Configure real profile URL in src/data/portfolioData.ts"
                      className="flex items-center justify-between p-3.5 rounded-xl bg-white/70 border border-zinc-200/70 text-xs text-zinc-500"
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-zinc-400" />
                        <span className="font-medium text-zinc-700">{item.platform}</span>
                      </span>
                      <span className="text-[11px] text-zinc-400">Link pending</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Honest Contact Form Column */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-white rounded-2xl p-7 sm:p-10 border border-zinc-200/90 shadow-sm space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-zinc-700 mb-2"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-4 py-3 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm text-[#09090B] placeholder:text-zinc-400 focus:outline-none focus:border-[#09090B] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-zinc-700 mb-2"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm text-[#09090B] placeholder:text-zinc-400 focus:outline-none focus:border-[#09090B] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-medium text-zinc-700 mb-2"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Project inquiry, design collaboration, or question"
                  className="w-full px-4 py-3 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm text-[#09090B] placeholder:text-zinc-400 focus:outline-none focus:border-[#09090B] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-zinc-700 mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your idea, timeline, or goals..."
                  className="w-full px-4 py-3 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm text-[#09090B] placeholder:text-zinc-400 focus:outline-none focus:border-[#09090B] transition-colors resize-y"
                />
              </div>

              {submitState.type === 'sent' && (
                <div
                  role="status"
                  className="p-4 rounded-xl bg-zinc-900 text-white text-xs leading-relaxed flex items-start gap-2.5"
                >
                  <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitState.detail}</span>
                </div>
              )}

              {submitState.type === 'error' && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs leading-relaxed flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitState.detail}</span>
                </div>
              )}

              {submitState.type === 'fallback' && (
                <div
                  role="status"
                  className="p-4 rounded-xl bg-[#F5F5F7] border border-zinc-300 text-zinc-700 text-xs leading-relaxed space-y-3"
                >
                  <p>{submitState.detail}</p>
                  <a
                    href={submitState.mailtoUrl}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#09090B] text-white font-medium hover:bg-zinc-800 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send via Email Client ({PORTFOLIO_CONFIG.email})</span>
                  </a>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#09090B] text-white text-sm font-medium hover:bg-zinc-800 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>

                <span className="text-xs text-zinc-500">
                  Direct fallback: <code className="font-mono">mailto:</code> ready
                </span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
