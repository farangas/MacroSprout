import { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Lock, WifiOff, AlertTriangle } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface DisclaimerGateProps {
  onAccept: () => void;
}

export function DisclaimerGate({ onAccept }: DisclaimerGateProps) {
  const [acknowledged, setAcknowledged] = useState(false);

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col items-center justify-center px-5 py-6 pt-safe pb-safe">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-md"
      >
        <div className="flex flex-col items-center text-center mb-5">
          <BrandMark className="w-15 h-15 mb-2.5 drop-shadow-[0_3px_0_rgba(30,92,62,0.2)]" />
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#3B2F2F]">
            Welcome to MacroSprout
          </h1>
          <p className="text-sm font-semibold text-[#6E5D57] mt-1">
            Little plates, big variety — a cozy meal journal for parents.
          </p>
        </div>

        {/* Prominent Non-Medical Disclaimer — editorial left-stripe callout */}
        <div className="bg-[#FFF4D6]/90 border-l-4 border-[#E09F3E] rounded-r-2xl px-4 py-3.5 mb-5">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4.5 h-4.5 text-[#B45309] shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-[#5C3A0B]">
              <p className="font-display font-bold uppercase tracking-wide text-[#7C4A03] mb-1">
                Not Medical or Food Advice
              </p>
              <p>
                MacroSprout is strictly a personal logging journal. It does{' '}
                <strong>not</strong> provide food advice, nutritional guidance,
                or medical recommendations, and must never be used for medical
                purposes or allergy management. Always rely on guidance from
                your pediatrician and authorized medical and childcare
                organizations.
              </p>
            </div>
          </div>
        </div>

        {/* Privacy & Free Highlights — circular icon badges directly on cream canvas */}
        <div className="space-y-3 mb-5 px-1">
          <div className="flex items-start gap-3 text-xs font-semibold text-[#6E5D57]">
            <div className="w-8 h-8 rounded-full bg-[#DCF6E6] flex items-center justify-center shrink-0">
              <Lock className="w-3.5 h-3.5 text-[#2F855A]" />
            </div>
            <span className="pt-0.5">
              <strong className="text-[#3B2F2F]">Private on your device:</strong>{' '}
              No accounts, no child profiles, and zero server uploads.
            </span>
          </div>
          <div className="flex items-start gap-3 text-xs font-semibold text-[#6E5D57]">
            <div className="w-8 h-8 rounded-full bg-[#FFEFC2] flex items-center justify-center shrink-0">
              <WifiOff className="w-3.5 h-3.5 text-[#B45309]" />
            </div>
            <span className="pt-0.5">
              <strong className="text-[#3B2F2F]">Free &amp; offline-first:</strong>{' '}
              Built-in food tagging works offline at $0 with 1-tap sticker control.
            </span>
          </div>
          <div className="flex items-start gap-3 text-xs font-semibold text-[#6E5D57]">
            <div className="w-8 h-8 rounded-full bg-[#E3EEFF] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
            </div>
            <span className="pt-0.5">
              <strong className="text-[#3B2F2F]">You stay in control:</strong>{' '}
              Customize reminder windows, export backups, or wipe all data anytime.
            </span>
          </div>
        </div>

        <label
          htmlFor="disclaimer-ack"
          className="flex items-start gap-3 py-3.5 px-1 border-t-2 border-dashed border-[#E6D7BC] cursor-pointer mb-4 select-none"
        >
          <input
            id="disclaimer-ack"
            type="checkbox"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
            className="mt-0.5 h-5 w-5 rounded border-stone-300 accent-[#2F855A] shrink-0"
          />
          <span className="text-xs text-[#3B2F2F] leading-relaxed font-bold">
            I understand that MacroSprout is a personal meal journal only—not
            food or medical advice—and I will rely on qualified medical and
            childcare professionals.
          </span>
        </label>

        <button
          id="disclaimer-accept-btn"
          type="button"
          disabled={!acknowledged}
          onClick={onAccept}
          className="w-full py-3.5 px-5 rounded-full font-display font-bold text-sm bg-[#2F855A] disabled:bg-stone-200 disabled:text-stone-400 text-white playful-btn"
        >
          Start Journaling
        </button>

        <div className="mt-4 flex items-center justify-center gap-4 text-xs font-semibold text-[#938178]">
          <a href="./privacy.html" target="_blank" rel="noreferrer" className="hover:text-[#3B2F2F] underline">
            Privacy Policy
          </a>
          <span>·</span>
          <a href="./support.html" target="_blank" rel="noreferrer" className="hover:text-[#3B2F2F] underline">
            Support
          </a>
        </div>
      </motion.div>
    </div>
  );
}
