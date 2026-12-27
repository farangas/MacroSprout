import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Calendar } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import type { CategoryItem, Meal } from '../types';
import { CATEGORY_HALO, CategoryIcon } from './CategoryIcon';
import { CategoryResearchToggle } from './ResearchExplainer';
import { cn } from '../lib/utils';

interface CategoryDetailSheetProps {
  category: CategoryItem | null;
  targetDays: number;
  lastConsumedLabel: string;
  matchingMeals: Meal[];
  onClose: () => void;
  onLogForCategory: (category: CategoryItem) => void;
}

export function CategoryDetailSheet({
  category,
  targetDays,
  lastConsumedLabel,
  matchingMeals,
  onClose,
  onLogForCategory,
}: CategoryDetailSheetProps) {
  useEffect(() => {
    if (!category) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [category, onClose]);

  return (
    <AnimatePresence>
      {category && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="category-sheet-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#3B2F2F]/45 backdrop-blur-xs"
          />

          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 10 }}
            transition={{ duration: 0.18 }}
            className="relative bg-white w-full max-w-md max-h-[85dvh] flex flex-col overflow-hidden rounded-[28px] shadow-2xl border-2 border-[#EFE3CC]"
          >
            {/* Pinned Header */}
            <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 border-b border-dashed border-[#E6D7BC] bg-[#FFF9EE]">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={cn(
                    'w-12 h-12 rounded-full flex items-center justify-center shrink-0',
                    CATEGORY_HALO[category.id]
                  )}
                >
                  <CategoryIcon categoryId={category.id} className="w-7 h-7" />
                </div>
                <div className="min-w-0">
                  <h2 id="category-sheet-title" className="font-display text-lg font-bold text-[#3B2F2F] leading-tight">
                    {category.name}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-[#6E5D57] mt-0.5">
                    <span className="whitespace-nowrap">
                      Last logged: <strong className="text-[#3B2F2F]">{lastConsumedLabel}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="whitespace-nowrap">Window: {targetDays}d</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close category details"
                className="w-9 h-9 flex items-center justify-center hover:bg-[#F3E7D2] rounded-full text-[#6E5D57] hover:text-[#3B2F2F] shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-auto overflow-y-auto px-5 py-4 space-y-4 min-h-0">
              <div>
                <h3 className="text-[11px] font-extrabold text-[#938178] uppercase tracking-wider mb-1.5">
                  Recent Matching Plates
                </h3>
                {matchingMeals.length === 0 ? (
                  <p className="text-xs font-semibold text-[#6E5D57] py-2 border-y border-dashed border-[#EFE3CC]">
                    No meals tagged with {category.name} yet.
                  </p>
                ) : (
                  <div className="divide-y divide-dashed divide-[#EFE3CC]">
                    {matchingMeals.slice(0, 4).map((meal) => (
                      <div key={meal.id} className="py-2 first:pt-0.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#2F855A] mb-0.5">
                          <Calendar className="w-3 h-3" />
                          {format(parseISO(meal.date), 'MMM d, yyyy')}
                        </div>
                        <p className="text-xs text-[#3B2F2F] font-bold">{meal.raw_text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-[11px] font-extrabold text-[#938178] uppercase tracking-wider mb-1">
                  Food Ideas (Reference Only)
                </h3>
                <p className="text-[11px] text-[#938178] mb-2 leading-relaxed">
                  Always follow age-appropriate guidance from your pediatrician or authorized childcare organizations.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {category.examples.map((ex) => (
                    <span
                      key={ex}
                      className="text-xs bg-[#FFF9EE] text-[#3B2F2F] px-3 py-1 rounded-full font-semibold"
                    >
                      {ex}
                    </span>
                  ))}
                </div>
              </div>

              <CategoryResearchToggle
                categoryId={category.id}
                categoryName={category.name}
              />
            </div>

            {/* Pinned Footer */}
            <div className="shrink-0 px-5 py-3.5 border-t border-dashed border-[#E6D7BC] bg-[#FFF9EE]/60">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogForCategory(category);
                }}
                className="w-full py-3 px-4 rounded-full bg-[#2F855A] text-white font-display text-sm font-bold playful-btn flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add a Meal with {category.name}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
