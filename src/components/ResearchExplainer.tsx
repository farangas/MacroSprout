import { useState } from 'react';
import { BookMarked, ChevronDown, ExternalLink, ShieldAlert } from 'lucide-react';
import type { CategoryId } from '../types';
import {
  CATEGORY_RESEARCH,
  OVERVIEW_AUTHORITIES,
  getCategorySources,
} from '../data/researchSources';
import { cn } from '../lib/utils';

interface CategoryResearchToggleProps {
  categoryId: CategoryId;
  categoryName: string;
  defaultOpen?: boolean;
}

/**
 * Collapsible per-category NL & DE research explainer with verified external links.
 */
export function CategoryResearchToggle({
  categoryId,
  categoryName,
  defaultOpen = false,
}: CategoryResearchToggleProps) {
  const [open, setOpen] = useState(defaultOpen);
  const research = CATEGORY_RESEARCH[categoryId];
  const sources = getCategorySources(categoryId);

  return (
    <div className="rounded-2xl bg-[#F7EEDB]/65 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#F3E6CC]/70 transition-colors"
      >
        <span className="text-xs font-bold text-[#1F6A47] flex items-center gap-1.5">
          <BookMarked className="w-3.5 h-3.5 text-[#2F855A] shrink-0" />
          Why track {categoryName}? (NL &amp; DE Research)
        </span>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-[#938178] shrink-0 transition-transform duration-200',
            open && 'rotate-180 text-[#2F855A]'
          )}
        />
      </button>

      {open && (
        <div className="px-3.5 pb-3.5 pt-2 border-t border-dashed border-[#E2D2B4] space-y-2.5 text-xs text-[#6E5D57] leading-relaxed">
          <p>{research.summary}</p>

          {research.safetyNote && (
            <div className="px-3 py-2 rounded-r-xl border-l-4 border-[#E09F3E] bg-[#FFF4D6] text-[11px] text-[#5C3A0B] flex items-start gap-2">
              <ShieldAlert className="w-3.5 h-3.5 text-[#B45309] shrink-0 mt-0.5" />
              <span>{research.safetyNote}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {sources.map((src) => (
              <a
                key={src.id}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white hover:bg-[#DCF6E6] text-[11px] font-bold text-[#2F855A] transition-colors"
              >
                <span className="px-1.5 py-0.5 rounded-full bg-[#DCF6E6] text-[#1F6A47] text-[9px] font-extrabold">
                  {src.country}
                </span>
                <span className="truncate max-w-[200px]">{src.organization.replace(/ \((NL|DE)\)$/, '')}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            ))}
          </div>

          <p className="text-[10px] text-[#938178]">
            Educational summary only — always rely on your pediatrician or authorized medical &amp; childcare organizations.
          </p>
        </div>
      )}
    </div>
  );
}

interface SourcesOverviewToggleProps {
  title?: string;
  defaultOpen?: boolean;
}

/**
 * Collapsible overview of all verified Dutch & German pediatric authorities.
 */
export function SourcesOverviewToggle({
  title = 'Official NL & DE Pediatric Research Sources',
  defaultOpen = false,
}: SourcesOverviewToggleProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-3xl bg-white/90 overflow-hidden shadow-[0_2px_0_0_#ECE0CA]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-[#FFF9EE] transition-colors"
      >
        <span className="font-display text-xs font-bold text-[#3B2F2F] flex items-center gap-2">
          <BookMarked className="w-4 h-4 text-[#2F855A] shrink-0" />
          {title}
        </span>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-[#938178] shrink-0 transition-transform duration-200',
            open && 'rotate-180 text-[#2F855A]'
          )}
        />
      </button>

      {open && (
        <div className="px-4 pb-4 pt-2.5 border-t border-dashed border-[#E8DAC0] space-y-3 text-xs text-[#6E5D57] leading-relaxed">
          <p>
            MacroSprout’s default categories were verified against official Dutch
            (<strong className="text-[#3B2F2F]">Voedingscentrum</strong>, <strong className="text-[#3B2F2F]">NVK</strong>,{' '}
            <strong className="text-[#3B2F2F]">Thuisarts.nl</strong>) and German (
            <strong className="text-[#3B2F2F]">Netzwerk Gesund ins Leben / BZfE</strong>,{' '}
            <strong className="text-[#3B2F2F]">DGKJ / AWMF S3</strong>) infant and toddler feeding guidelines.
          </p>

          <div className="pl-3 border-l-4 border-[#9AE0B6] text-[11px] text-[#6E5D57] space-y-1">
            <p className="font-bold text-[#3B2F2F]">Important clinical nuances:</p>
            <p>
              • Strongest clinical-trial evidence for early introduction + weekly
              continuation applies to <strong className="text-[#3B2F2F]">Peanut</strong> and{' '}
              <strong className="text-[#3B2F2F]">Egg</strong>; the other 7 allergens reflect common
              childhood allergens and general dietary diversity.
            </p>
            <p>
              • Official NL &amp; DE guidelines also highlight items outside a
              food log—such as daily <strong className="text-[#3B2F2F]">Vitamin D supplements</strong>,
              iodine, choking-safe textures (no whole nuts under age 4), and
              avoiding honey, raw egg/fish/meat, liver spreads, and added salt
              in infancy.
            </p>
          </div>

          <ul className="divide-y divide-[#EFE3CC]">
            {OVERVIEW_AUTHORITIES.map((src) => (
              <li key={src.id}>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 py-2.5 hover:text-[#2F855A] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded-full bg-[#DCF6E6] text-[#1F6A47] text-[10px] font-extrabold">
                        {src.country}
                      </span>
                      <span className="font-bold text-[#3B2F2F] truncate">
                        {src.organization}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6E5D57] truncate mt-0.5">
                      {src.title}
                    </p>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-[#2F855A] shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
