import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle2, Sparkles, WifiOff, AlertCircle, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import {
  CATEGORIES,
  type CategoryId,
  type Meal,
  type ParseSource,
} from '../types';
import { parseMealOffline } from '../services/offlineParser';
import { parseMealWithByokGemini } from '../services/geminiService';
import { CategoryIcon } from './CategoryIcon';
import { cn } from '../lib/utils';

interface MealModalProps {
  isOpen: boolean;
  editingMeal: Meal | null;
  initialCategoryHint: CategoryId | null;
  recentFoods: string[];
  hasByokKey: boolean;
  byokApiKey: string;
  byokModel: string;
  onClose: () => void;
  onSave: (meal: Omit<Meal, 'id' | 'createdAt'>, editingId?: string) => void;
  onOpenSettingsForKey: () => void;
}

export function MealModal({
  isOpen,
  editingMeal,
  initialCategoryHint,
  recentFoods,
  hasByokKey,
  byokApiKey,
  byokModel,
  onClose,
  onSave,
  onOpenSettingsForKey,
}: MealModalProps) {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [rawText, setRawText] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Set<CategoryId>>(new Set());
  const [hasManualOverride, setHasManualOverride] = useState(false);
  const [parseSource, setParseSource] = useState<ParseSource>('offline');
  const [aiMappings, setAiMappings] = useState<Record<string, CategoryId[]> | null>(null);
  const [aiIngredients, setAiIngredients] = useState<string[] | null>(null);
  const [isAiParsing, setIsAiParsing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    setAiMappings(null);
    setAiIngredients(null);
    setIsAiParsing(false);

    if (editingMeal) {
      setDate(editingMeal.date);
      setRawText(editingMeal.raw_text);
      setSelectedCategories(new Set(editingMeal.categories_hit));
      setHasManualOverride(true);
      setParseSource(editingMeal.parseSource);
    } else {
      setDate(format(new Date(), 'yyyy-MM-dd'));
      setRawText('');
      setSelectedCategories(
        initialCategoryHint ? new Set([initialCategoryHint]) : new Set()
      );
      setHasManualOverride(Boolean(initialCategoryHint));
      setParseSource(initialCategoryHint ? 'manual' : 'offline');
    }
  }, [isOpen, editingMeal, initialCategoryHint]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const offlinePreview = useMemo(() => parseMealOffline(rawText), [rawText]);

  const handleTextChange = (nextText: string) => {
    setRawText(nextText);
    if (!hasManualOverride) {
      const parsed = parseMealOffline(nextText);
      setSelectedCategories(new Set(parsed.categories_hit));
      setParseSource('offline');
    }
  };

  const toggleCategory = (catId: CategoryId) => {
    setHasManualOverride(true);
    setParseSource('manual');
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  };

  const handleClearTags = () => {
    setHasManualOverride(true);
    setParseSource('manual');
    setSelectedCategories(new Set());
  };

  const handleAppendQuickFood = (food: string) => {
    const trimmed = rawText.trim();
    const nextText = trimmed ? `${trimmed}, ${food}` : food;
    setRawText(nextText);
    if (!editingMeal && !hasManualOverride) {
      const parsed = parseMealOffline(nextText);
      setSelectedCategories(new Set(parsed.categories_hit));
      setParseSource('offline');
    }
  };

  const handleRunOfflineDetect = () => {
    const parsed = parseMealOffline(rawText);
    setSelectedCategories(new Set(parsed.categories_hit));
    setAiMappings(null);
    setAiIngredients(null);
    setHasManualOverride(false);
    setParseSource('offline');
    setErrorMessage(null);
  };

  const handleByokAiParse = async () => {
    if (!rawText.trim()) return;
    setErrorMessage(null);
    setIsAiParsing(true);
    try {
      const result = await parseMealWithByokGemini(rawText, byokApiKey, byokModel);
      setSelectedCategories(new Set(result.categories_hit));
      setAiMappings(result.ingredient_mappings);
      setAiIngredients(result.parsed_ingredients);
      setHasManualOverride(true);
      setParseSource('byok_ai');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'AI tagging failed. You can still tag manually.'
      );
    } finally {
      setIsAiParsing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText.trim()) return;

    const finalCategories = Array.from(selectedCategories);
    const parsedIngredients = aiIngredients ?? offlinePreview.parsed_ingredients;
    const ingredientMappings = aiMappings ?? offlinePreview.ingredient_mappings;

    onSave(
      {
        date,
        raw_text: rawText.trim(),
        parsed_ingredients: parsedIngredients,
        categories_hit: finalCategories,
        ingredient_mappings: ingredientMappings,
        parseSource,
        updatedAt: editingMeal ? new Date().toISOString() : undefined,
      },
      editingMeal?.id
    );
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="meal-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-stone-900/50 backdrop-blur-xs"
          />

          <motion.form
            id="meal-entry-form"
            onSubmit={handleSubmit}
            initial={{ scale: 0.96, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 10 }}
            transition={{ duration: 0.18 }}
            className="relative bg-white w-full max-w-lg max-h-[85dvh] flex flex-col overflow-hidden rounded-[28px] shadow-2xl border-2 border-[#EFE3CC]"
          >
            {/* Pinned Header */}
            <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-3.5 border-b-2 border-[#EFE3CC] bg-[#FFF9EE]">
              <div>
                <h2 id="meal-modal-title" className="font-display text-lg font-bold text-[#3B2F2F] leading-tight">
                  {editingMeal ? 'Edit Meal Entry' : 'Add a Meal'}
                </h2>
                <p className="text-[11px] font-semibold text-[#6E5D57] flex items-center gap-1 mt-0.5">
                  <WifiOff className="w-3 h-3 text-[#2F855A]" />
                  Auto-tags offline · Tap any sticker to adjust
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close meal modal"
                className="w-9 h-9 flex items-center justify-center bg-white border-2 border-[#EFE3CC] hover:border-[#D9C8AA] rounded-full transition-colors text-[#6E5D57] hover:text-[#3B2F2F]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body (flex-auto for WebKit/Safari safety) */}
            <div className="flex-auto overflow-y-auto px-5 py-4 space-y-3.5 min-h-0">
                {errorMessage && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-red-800 text-xs font-medium flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Clean Open Inline Date Row (no nested box) */}
                <div className="flex items-center justify-between gap-3 pb-2.5 border-b-2 border-dashed border-[#EFE3CC]">
                  <label
                    htmlFor="meal-date"
                    className="text-xs font-bold text-[#6E5D57] flex items-center gap-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#2F855A]" />
                    Date
                  </label>
                  <input
                    id="meal-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="bg-[#FFF9EE] px-3 py-1 rounded-full text-xs font-bold text-[#3B2F2F] focus:outline-none text-right"
                  />
                </div>

                {/* Meal Textarea */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="meal-text"
                      className="text-xs font-bold text-[#6E5D57] uppercase tracking-wide"
                    >
                      What was on the plate?
                    </label>
                    {hasManualOverride && rawText.trim() && (
                      <button
                        type="button"
                        onClick={handleRunOfflineDetect}
                        className="text-[11px] font-bold text-[#2F855A] hover:underline"
                      >
                        Re-detect offline
                      </button>
                    )}
                  </div>
                  <textarea
                    id="meal-text"
                    placeholder="e.g., Scrambled egg with spinach, peanut butter on toast, and strawberries"
                    value={rawText}
                    onChange={(e) => handleTextChange(e.target.value)}
                    className="w-full p-3 bg-[#FFF9EE] border-2 border-[#EFE3CC] rounded-2xl focus:ring-2 focus:ring-[#2F855A]/25 focus:border-[#2F855A] outline-none transition-all h-20 resize-none text-sm font-semibold text-[#3B2F2F] placeholder:text-[#938178]"
                  />

                  {recentFoods.length > 0 && (
                    <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] text-[#938178] font-bold">
                        Quick add:
                      </span>
                      {recentFoods.slice(0, 5).map((food) => (
                        <button
                          key={food}
                          type="button"
                          onClick={() => handleAppendQuickFood(food)}
                          className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F7EEDB] hover:bg-[#DCF6E6] text-[#6E5D57] hover:text-[#1F6A47] capitalize transition-colors"
                        >
                          + {food}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Open Inline Optional BYOK AI Row (no nested box) */}
                <div className="flex items-center justify-between gap-2 py-2 border-y-2 border-dashed border-[#EFE3CC]">
                  {hasByokKey ? (
                    <>
                      <span className="text-[11px] text-[#6E5D57] font-semibold">
                        Complex recipe? Suggest stickers with your key.
                      </span>
                      <button
                        type="button"
                        onClick={handleByokAiParse}
                        disabled={isAiParsing || !rawText.trim()}
                        className="shrink-0 px-3 py-1 rounded-full bg-[#DCF6E6] text-[#1F6A47] hover:bg-[#C5EED6] disabled:opacity-45 text-[11px] font-bold flex items-center gap-1 transition-colors"
                      >
                        <Sparkles className={cn('w-3 h-3', isAiParsing && 'animate-spin')} />
                        {isAiParsing ? 'Tagging...' : 'AI Tag'}
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-[11px] text-[#6E5D57] font-semibold">
                        Offline auto-tagging active ($0).
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenSettingsForKey();
                        }}
                        className="text-[11px] font-bold text-[#2F855A] hover:underline shrink-0"
                      >
                        Optional BYOK AI
                      </button>
                    </>
                  )}
                </div>

                {/* 1-Tap Pill Stickers */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#6E5D57] uppercase tracking-wide">
                      Stickers ({selectedCategories.size} selected)
                    </span>
                    {selectedCategories.size > 0 && (
                      <button
                        type="button"
                        onClick={handleClearTags}
                        className="text-[11px] font-bold text-[#938178] hover:text-[#3B2F2F]"
                      >
                        Clear all
                      </button>
                    )}
                  </div>

                  <div>
                    <p className="text-[10px] font-extrabold text-[#938178] uppercase tracking-wider mb-1.5">
                      Key Nutrients
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {CATEGORIES.filter((c) => c.type === 'Nutrient').map((cat) => {
                        const active = selectedCategories.has(cat.id);
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => toggleCategory(cat.id)}
                            aria-pressed={active}
                            className={cn(
                              'px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5',
                              active
                                ? 'bg-[#2F855A] text-white shadow-[0_2px_0_0_#1E5C3E]'
                                : 'bg-[#FFF9EE] text-[#3B2F2F] hover:bg-[#F5EBDA]'
                            )}
                          >
                            <CategoryIcon categoryId={cat.id} className="w-4 h-4 shrink-0" />
                            {cat.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-extrabold text-[#938178] uppercase tracking-wider mb-1.5">
                      Common Allergens
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {CATEGORIES.filter((c) => c.type === 'Allergen').map((cat) => {
                        const active = selectedCategories.has(cat.id);
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => toggleCategory(cat.id)}
                            aria-pressed={active}
                            className={cn(
                              'px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5',
                              active
                                ? 'bg-[#2F855A] text-white shadow-[0_2px_0_0_#1E5C3E]'
                                : 'bg-[#FFF9EE] text-[#3B2F2F] hover:bg-[#F5EBDA]'
                            )}
                          >
                            <CategoryIcon categoryId={cat.id} className="w-4 h-4 shrink-0" />
                            {cat.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

            {/* Pinned Footer — Always visible & reachable */}
            <div className="shrink-0 px-5 py-3.5 border-t-2 border-[#EFE3CC] bg-[#FFF9EE]/60">
              <button
                id="save-meal-btn"
                type="submit"
                disabled={!rawText.trim() || isAiParsing}
                className="w-full bg-[#2F855A] disabled:bg-stone-200 disabled:text-stone-400 text-white font-display font-bold py-3 rounded-full playful-btn flex items-center justify-center gap-2 text-sm"
              >
                <CheckCircle2 className="w-5 h-5" />
                {editingMeal ? 'Update Entry' : 'Save Meal'}
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}
