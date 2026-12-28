import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  AlertTriangle,
  Lock,
  Bug,
  Lightbulb,
  Send,
  Copy,
  Check,
  MessageSquareHeart,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { SourcesOverviewToggle } from './ResearchExplainer';

const FEEDBACK_EMAIL = 'macrosprout@farangas.com';
const APP_VERSION = '1.0.0';

type InfoTab = 'notice' | 'feedback';
type FeedbackKind = 'bug' | 'feature';

interface DisclaimerModalProps {
  isOpen: boolean;
  initialTab?: InfoTab;
  onClose: () => void;
  onNotify?: (message: string) => void;
}

export function DisclaimerModal({
  isOpen,
  initialTab = 'notice',
  onClose,
  onNotify,
}: DisclaimerModalProps) {
  const [tab, setTab] = useState<InfoTab>(initialTab);
  const [kind, setKind] = useState<FeedbackKind>('feature');
  const [summary, setSummary] = useState('');
  const [details, setDetails] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setCopied(false);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const buildReportText = () => {
    const label = kind === 'bug' ? 'Bug Report' : 'Feature Request';
    const platform =
      typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown';
    return [
      `Type: ${label}`,
      `App: MacroSprout v${APP_VERSION}`,
      `Summary: ${summary.trim()}`,
      '',
      'Details:',
      details.trim() || '(No extra details provided)',
      '',
      `Device info: ${platform}`,
    ].join('\n');
  };

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) return;
    const prefix = kind === 'bug' ? '[MacroSprout Bug]' : '[MacroSprout Feature]';
    const subject = encodeURIComponent(`${prefix} ${summary.trim()}`);
    const body = encodeURIComponent(buildReportText());
    window.location.href = `mailto:${FEEDBACK_EMAIL}?subject=${subject}&body=${body}`;
    onNotify?.('Opening your email app with your feedback draft.');
    setSummary('');
    setDetails('');
    onClose();
  };

  const handleCopyReport = async () => {
    if (!summary.trim()) return;
    try {
      await navigator.clipboard.writeText(buildReportText());
      setCopied(true);
      onNotify?.('Feedback copied to clipboard.');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      onNotify?.('Could not access clipboard automatically.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="info-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-stone-900/50 backdrop-blur-xs"
          />

          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 10 }}
            transition={{ duration: 0.18 }}
            className="relative bg-white w-full max-w-md max-h-[85dvh] flex flex-col overflow-hidden rounded-[28px] shadow-2xl border-2 border-[#EFE3CC]"
          >
            <div className="shrink-0 px-5 pt-4 pb-3 border-b border-dashed border-[#E6D7BC] bg-[#FFF9EE] space-y-3">
              <div className="flex items-center justify-between">
                <h2 id="info-modal-title" className="font-display text-lg font-bold text-[#3B2F2F]">
                  Info &amp; Feedback
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close information dialog"
                  className="w-9 h-9 flex items-center justify-center hover:bg-[#F3E7D2] rounded-full text-[#6E5D57] hover:text-[#3B2F2F] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Pill Segmented Switcher */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#F5EBDA]">
                <button
                  id="info-tab-notice"
                  type="button"
                  onClick={() => setTab('notice')}
                  className={cn(
                    'py-2 px-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5',
                    tab === 'notice'
                      ? 'bg-white text-[#2F855A] shadow-xs'
                      : 'text-[#6E5D57] hover:text-[#3B2F2F]'
                  )}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Notice &amp; Privacy
                </button>
                <button
                  id="info-tab-feedback"
                  type="button"
                  onClick={() => setTab('feedback')}
                  className={cn(
                    'py-2 px-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5',
                    tab === 'feedback'
                      ? 'bg-white text-[#2F855A] shadow-xs'
                      : 'text-[#6E5D57] hover:text-[#3B2F2F]'
                  )}
                >
                  <MessageSquareHeart className="w-3.5 h-3.5" />
                  Send Feedback
                </button>
              </div>
            </div>

            <div className="flex-auto overflow-y-auto px-5 py-4 min-h-0">

            {tab === 'notice' ? (
              <div className="space-y-4">
                <div className="px-4 py-3.5 rounded-r-2xl border-l-4 border-[#E09F3E] bg-[#FFF4D6]/90 text-xs text-[#5C3A0B] leading-relaxed flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-display font-bold uppercase tracking-wide text-[#78350F] mb-1">
                      Not Food or Medical Advice
                    </p>
                    <p>
                      MacroSprout is a personal meal journal only. It does not offer
                      medical, pediatric, or nutritional advice and should never be
                      used for medical decisions or allergy management. Always rely
                      on qualified healthcare providers and authorized medical and
                      childcare organizations.
                    </p>
                  </div>
                </div>

                <div className="px-1 text-xs text-[#6E5D57] leading-relaxed flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#DCF6E6] flex items-center justify-center shrink-0 mt-0.5">
                    <Lock className="w-3.5 h-3.5 text-[#2F855A]" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-[#3B2F2F] mb-0.5">On-Device Privacy</p>
                    <p>
                      Your journal stays privately on this device. No child names,
                      birthdates, accounts, or analytics are collected or sent to
                      developer servers.
                    </p>
                  </div>
                </div>

                <SourcesOverviewToggle title="Official NL & DE Pediatric Sources" />

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-3 text-xs font-bold text-[#6E5D57]">
                    <a href="./privacy.html" target="_blank" rel="noreferrer" className="underline hover:text-[#2F855A]">
                      Privacy Policy
                    </a>
                    <a href="./support.html" target="_blank" rel="noreferrer" className="underline hover:text-[#2F855A]">
                      Support
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('feedback')}
                    className="text-xs font-bold text-[#2F855A] hover:underline"
                  >
                    Report a bug or idea &rarr;
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 rounded-full bg-[#2F855A] text-white font-display text-sm font-bold playful-btn"
                >
                  Got it
                </button>
              </div>
            ) : (
              <form onSubmit={handleSendEmail} className="space-y-3.5">
                <p className="text-xs text-[#6E5D57] leading-relaxed">
                  Spotted a bug or have an idea for MacroSprout? Your meal logs are{' '}
                  <strong className="text-[#3B2F2F]">never</strong> attached.
                </p>

                {/* Bug vs Feature pill selector */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="feedback-type-bug"
                    type="button"
                    onClick={() => setKind('bug')}
                    aria-pressed={kind === 'bug'}
                    className={cn(
                      'py-2.5 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all',
                      kind === 'bug'
                        ? 'bg-[#FFE4DF] text-[#8F2D24]'
                        : 'bg-[#FFF9EE] text-[#6E5D57] hover:bg-[#F5EBDA]'
                    )}
                  >
                    <Bug className="w-4 h-4" />
                    Report a Bug
                  </button>
                  <button
                    id="feedback-type-feature"
                    type="button"
                    onClick={() => setKind('feature')}
                    aria-pressed={kind === 'feature'}
                    className={cn(
                      'py-2.5 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all',
                      kind === 'feature'
                        ? 'bg-[#DCF6E6] text-[#1B4D34]'
                        : 'bg-[#FFF9EE] text-[#6E5D57] hover:bg-[#F5EBDA]'
                    )}
                  >
                    <Lightbulb className="w-4 h-4" />
                    Request Feature
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="feedback-summary"
                    className="block text-[11px] font-bold text-[#6E5D57] uppercase tracking-wide mb-1"
                  >
                    Short Summary
                  </label>
                  <input
                    id="feedback-summary"
                    type="text"
                    required
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder={
                      kind === 'bug'
                        ? 'e.g., Date picker did not save yesterday'
                        : 'e.g., Add weekly summary export'
                    }
                    className="w-full px-4 py-2.5 text-sm bg-[#FFF9EE] rounded-full text-[#3B2F2F] placeholder:text-[#938178] focus:outline-none focus:ring-2 focus:ring-[#2F855A]/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="feedback-details"
                    className="block text-[11px] font-bold text-[#6E5D57] uppercase tracking-wide mb-1"
                  >
                    Details (Optional)
                  </label>
                  <textarea
                    id="feedback-details"
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="What happened, or how would this feature help?"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9EE] rounded-2xl h-24 resize-none text-[#3B2F2F] placeholder:text-[#938178] focus:outline-none focus:ring-2 focus:ring-[#2F855A]/25"
                  />
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    id="feedback-copy-btn"
                    type="button"
                    disabled={!summary.trim()}
                    onClick={handleCopyReport}
                    className="px-4 py-3 rounded-full bg-[#FFF9EE] hover:bg-[#F5EBDA] disabled:bg-stone-100 disabled:text-stone-400 text-xs font-bold text-[#3B2F2F] flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {copied ? <Check className="w-4 h-4 text-[#2F855A]" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    id="feedback-send-btn"
                    type="submit"
                    disabled={!summary.trim()}
                    className="flex-1 py-3 px-4 rounded-full bg-[#2F855A] disabled:bg-stone-200 disabled:text-stone-400 text-white font-display text-sm font-bold playful-btn flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Send via Email
                  </button>
                </div>
              </form>
            )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
