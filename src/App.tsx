import { useEffect, useMemo, useRef, useState } from 'react';
import { format, differenceInCalendarDays, parseISO } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Utensils,
  Edit2,
  Trash2,
  LayoutGrid,
  BookOpen,
  Settings,
  Info,
  ListChecks,
  Search,
  Undo2,
  AlertTriangle,
  ChevronRight,
  ScrollText,
} from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import {
  CATEGORIES,
  DEFAULT_SETTINGS,
  type AppSettings,
  type CategoryId,
  type CategoryItem,
  type Meal,
} from './types';
import { normalizeIngredient } from './services/offlineParser';
import {
  clearAllLocalData,
  loadMeals,
  loadSettings,
  saveMeals,
  saveSettings,
  sortMealsDescending,
} from './services/storage';
import { DisclaimerGate } from './components/DisclaimerGate';
import { DisclaimerModal } from './components/DisclaimerModal';
import { MealModal } from './components/MealModal';
import { CategoryDetailSheet } from './components/CategoryDetailSheet';
import { CategoryIcon, CATEGORY_HALO } from './components/CategoryIcon';
import { BrandMark } from './components/BrandMark';
import {
  CategoryResearchToggle,
  SourcesOverviewToggle,
} from './components/ResearchExplainer';
import { SettingsView } from './components/SettingsView';
import { cn } from './lib/utils';

type TabType = 'dashboard' | 'journal' | 'library' | 'settings';

function triggerLightHaptic() {
  if (!Capacitor.isNativePlatform()) return;
  Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
}

export default function App() {
  const [meals, setMeals] = useState<Meal[]>(() => loadMeals());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [initialCategoryHint, setInitialCategoryHint] = useState<CategoryId | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryItem | null>(null);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [infoInitialTab, setInfoInitialTab] = useState<'notice' | 'feedback'>('notice');

  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deletedMealUndo, setDeletedMealUndo] = useState<Meal | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [historySearch, setHistorySearch] = useState('');
  const [librarySearch, setLibrarySearch] = useState('');

  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    StatusBar.setStyle({ style: Style.Light }).catch(() => {});
    StatusBar.setBackgroundColor({ color: '#FFF9EE' }).catch(() => {});
  }, []);

  useEffect(() => {
    try {
      saveMeals(meals);
    } catch {
      showToast('Device storage is full. Export a backup and clear old entries.');
    }
  }, [meals]);

  useEffect(() => {
    try {
      saveSettings(settings);
    } catch {
      showToast('Could not save settings to device storage.');
    }
  }, [settings]);

  const showToast = (message: string, undoMeal: Meal | null = null) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    setDeletedMealUndo(undoMeal);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      setDeletedMealUndo(null);
    }, 5000);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const getTargetDays = (category: CategoryItem) =>
    settings.customIntervals[category.id] ?? category.defaultIntervalDays;

  const getCategoryLastMeal = (categoryId: CategoryId): Meal | undefined =>
    meals.find((m) => m.categories_hit.includes(categoryId));

  const getStatusStyle = (category: CategoryItem, compact = false) => {
    const lastMeal = getCategoryLastMeal(category.id);
    if (!lastMeal) {
      return {
        pebble: 'pebble-idle',
        coin: 'bg-white coin-idle',
        dot: 'bg-[#E76F51]',
        textColor: 'text-[#B54E42]',
        label: compact ? 'Not yet' : 'Not logged yet',
      };
    }

    const daysSince = differenceInCalendarDays(new Date(), parseISO(lastMeal.date));
    const targetDays = getTargetDays(category);

    if (daysSince < 0) {
      return {
        pebble: 'pebble-recent',
        coin: 'bg-[#DCF6E6] coin-recent',
        dot: 'bg-[#2F855A]',
        textColor: 'text-[#1B5E3F]',
        label: `In ${Math.abs(daysSince)}d`,
      };
    }

    const label =
      daysSince === 0
        ? 'Today'
        : daysSince === 1
          ? compact
            ? '1d ago'
            : 'Yesterday'
          : `${daysSince}d ago`;

    if (daysSince <= targetDays) {
      return {
        pebble: 'pebble-recent',
        coin: 'bg-[#DCF6E6] coin-recent',
        dot: 'bg-[#2F855A]',
        textColor: 'text-[#1B5E3F]',
        label,
      };
    }

    if (daysSince <= Math.ceil(targetDays * 1.5)) {
      return {
        pebble: 'pebble-soon',
        coin: 'bg-[#FFEFC2] coin-soon',
        dot: 'bg-[#F59E0B]',
        textColor: 'text-[#9C570A]',
        label,
      };
    }

    return {
      pebble: 'pebble-overdue',
      coin: 'bg-[#FFE4DF] coin-overdue',
      dot: 'bg-[#E76F51]',
      textColor: 'text-[#B54E42]',
      label,
    };
  };

  const foodLibrary = useMemo(() => {
    const library: Record<string, Set<CategoryId>> = {};

    for (const meal of meals) {
      for (const ing of meal.parsed_ingredients) {
        const key = normalizeIngredient(ing);
        if (!key) continue;
        if (!library[key]) library[key] = new Set();
      }
      for (const [ing, cats] of Object.entries(meal.ingredient_mappings)) {
        const key = normalizeIngredient(ing);
        if (!key) continue;
        if (!library[key]) library[key] = new Set();
        for (const cat of cats) {
          library[key].add(cat);
        }
      }
    }

    return library;
  }, [meals]);

  const recentFoods = useMemo(() => {
    const ordered: string[] = [];
    const seen = new Set<string>();
    for (const meal of meals.slice(0, 12)) {
      for (const ing of meal.parsed_ingredients) {
        const key = normalizeIngredient(ing);
        if (!key || seen.has(key)) continue;
        seen.add(key);
        ordered.push(key);
        if (ordered.length >= 8) return ordered;
      }
    }
    return ordered;
  }, [meals]);

  const filteredMeals = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return meals;
    return meals.filter(
      (m) =>
        m.raw_text.toLowerCase().includes(q) ||
        m.categories_hit.some((c) => c.toLowerCase().includes(q)) ||
        m.date.includes(q)
    );
  }, [meals, historySearch]);

  const filteredFoodLibrary = useMemo(() => {
    const entries = Object.entries(foodLibrary).sort(([a], [b]) => a.localeCompare(b));
    const q = librarySearch.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      ([food, cats]) =>
        food.includes(q) ||
        Array.from(cats).some((c) => c.toLowerCase().includes(q))
    );
  }, [foodLibrary, librarySearch]);

  const handleAcceptDisclaimer = () => {
    triggerLightHaptic();
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setSettings((prev) => ({
      ...prev,
      disclaimerAcceptedAt: new Date().toISOString(),
    }));
  };

  const handleOpenNewMeal = (categoryHint: CategoryId | null = null) => {
    triggerLightHaptic();
    setEditingMeal(null);
    setInitialCategoryHint(categoryHint);
    setIsModalOpen(true);
  };

  const handleEditMeal = (meal: Meal) => {
    triggerLightHaptic();
    setEditingMeal(meal);
    setInitialCategoryHint(null);
    setIsModalOpen(true);
  };

  const handleOpenInfo = (initial: 'notice' | 'feedback' = 'notice') => {
    triggerLightHaptic();
    setInfoInitialTab(initial);
    setIsInfoOpen(true);
  };

  const handleSaveMeal = (
    mealData: Omit<Meal, 'id' | 'createdAt'>,
    editingId?: string
  ) => {
    triggerLightHaptic();
    if (editingId) {
      setMeals((prev) =>
        sortMealsDescending(
          prev.map((m) => (m.id === editingId ? { ...m, ...mealData } : m))
        )
      );
      showToast('Meal entry updated.');
    } else {
      const newMeal: Meal = {
        ...mealData,
        id:
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        createdAt: new Date().toISOString(),
      };
      setMeals((prev) => sortMealsDescending([newMeal, ...prev]));
      showToast('Meal entry saved locally.');
    }
  };

  const handleConfirmDelete = (meal: Meal) => {
    triggerLightHaptic();
    setPendingDeleteId(null);
    setMeals((prev) => prev.filter((m) => m.id !== meal.id));
    showToast('Meal entry removed.', meal);
  };

  const handleUndoDelete = () => {
    if (!deletedMealUndo) return;
    setMeals((prev) => sortMealsDescending([deletedMealUndo, ...prev]));
    setDeletedMealUndo(null);
    setToastMessage(null);
  };

  const handleImportBackup = (
    importedMeals: Meal[],
    customIntervals: Partial<Record<CategoryId, number>>
  ) => {
    setMeals((prev) => {
      const byId = new Map<string, Meal>();
      for (const m of prev) byId.set(m.id, m);
      for (const m of importedMeals) byId.set(m.id, m);
      return sortMealsDescending(Array.from(byId.values()));
    });
    if (Object.keys(customIntervals).length > 0) {
      setSettings((prev) => ({
        ...prev,
        customIntervals: { ...prev.customIntervals, ...customIntervals },
      }));
    }
  };

  const handleClearAllData = () => {
    clearAllLocalData();
    setMeals([]);
    setSettings({
      ...DEFAULT_SETTINGS,
      disclaimerAcceptedAt: new Date().toISOString(),
    });
    showToast('All local data erased from this device.');
  };

  if (!settings.disclaimerAcceptedAt) {
    return <DisclaimerGate onAccept={handleAcceptDisclaimer} />;
  }

  const latestMeal = meals[0] ?? null;

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col pb-20">
      {/* Compact Airy Storybook Header */}
      <header className="bg-[#FFF9EE]/95 backdrop-blur-md border-b border-dashed border-[#E6D7BC] sticky top-0 z-20 pt-safe shrink-0">
        <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-9 h-9 shrink-0 drop-shadow-[0_2px_0_rgba(30,92,62,0.2)]" />
            <div>
              <h1 className="font-display font-bold text-lg text-[#3B2F2F] leading-none tracking-tight">
                MacroSprout
              </h1>
              <p className="text-[10px] font-bold text-[#938178] mt-0.5">
                Little plates, big variety
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              id="open-info-btn"
              type="button"
              onClick={() => handleOpenInfo('notice')}
              aria-label="Info, disclaimer, and feedback"
              className="flex items-center justify-center gap-1.5 min-w-10 min-h-10 px-2.5 rounded-full text-xs font-bold text-[#6E5D57] hover:text-[#2F855A] hover:bg-[#F4E9D4] transition-colors focus-visible:outline-2 focus-visible:outline-[#2F855A] focus-visible:outline-offset-2 outline-none"
            >
              <Info className="w-4.5 h-4.5" />
              <span className="hidden sm:inline">Info &amp; Feedback</span>
            </button>

            <button
              id="log-meal-fab"
              type="button"
              onClick={() => handleOpenNewMeal(null)}
              aria-label="Add a meal"
              className="inline-flex items-center justify-center gap-1.5 min-h-10 px-4 rounded-full bg-[#2F855A] text-white font-display font-bold text-xs playful-btn focus-visible:outline-2 focus-visible:outline-[#2F855A] focus-visible:outline-offset-2 outline-none"
            >
              <Plus className="w-4 h-4" />
              <span>Add Meal</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={cn(
          'max-w-xl w-full mx-auto px-4 flex-1 flex flex-col',
          activeTab === 'dashboard' ? 'py-2.5' : 'pt-5 pb-4'
        )}
      >
        {activeTab === 'dashboard' && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.16 }}
            className="flex flex-col gap-3"
          >
            {/* Friendly Header + Legend Row */}
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-[#3B2F2F]">
                On the Plate
              </h2>
              <div className="flex items-center gap-2.5 text-[10px] font-bold text-[#6E5D57]">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#2F855A]" />
                  Recent
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                  Soon
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#E76F51]" />
                  Not yet
                </span>
              </div>
            </div>

            {/* Key Nutrients — 5 floating circular coin medallions directly on cream canvas (zero outer boxes) */}
            <section aria-label="Key Nutrients">
              <h3 className="text-[10px] font-extrabold text-[#938178] uppercase tracking-widest mb-1.5">
                Key Nutrients
              </h3>
              <div className="grid grid-cols-5 gap-1">
                {CATEGORIES.filter((c) => c.type === 'Nutrient').map((cat) => {
                  const status = getStatusStyle(cat, true);
                  const shortName = cat.name === 'Vitamin C' ? 'Vit C' : cat.name;
                  return (
                    <motion.button
                      key={cat.id}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => {
                        triggerLightHaptic();
                        setSelectedCategory(cat);
                      }}
                      className="flex flex-col items-center justify-start gap-1 text-center py-0.5 focus-visible:outline-2 focus-visible:outline-[#2F855A] rounded-2xl outline-none"
                    >
                      <span
                        className={cn(
                          'relative w-12 h-12 rounded-full flex items-center justify-center tile-press',
                          status.coin
                        )}
                      >
                        <CategoryIcon categoryId={cat.id} className="w-6.5 h-6.5" />
                        <span
                          className={cn(
                            'absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-[#FFF9EE]',
                            status.dot
                          )}
                        />
                      </span>
                      <span className="font-display text-[11px] font-bold text-[#3B2F2F] leading-none truncate max-w-full mt-0.5">
                        {shortName}
                      </span>
                      <span className={cn('text-[10px] font-extrabold leading-none', status.textColor)}>
                        {status.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </section>

            {/* Common Allergens — 3x3 hand-cut organic clay pebbles (no wireframe box borders or nested circles) */}
            <section aria-label="Common Allergens">
              <h3 className="text-[10px] font-extrabold text-[#938178] uppercase tracking-widest mb-1.5">
                Common Allergens
              </h3>
              <div className="grid grid-cols-3 gap-2.5">
                {CATEGORIES.filter((c) => c.type === 'Allergen').map((cat, idx) => {
                  const status = getStatusStyle(cat, true);
                  const pebbleShape =
                    idx % 3 === 0
                      ? 'sticker-pebble-0'
                      : idx % 3 === 1
                        ? 'sticker-pebble-1'
                        : 'sticker-pebble-2';
                  return (
                    <motion.button
                      key={cat.id}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        triggerLightHaptic();
                        setSelectedCategory(cat);
                      }}
                      className={cn(
                        'px-2 py-2.5 flex flex-col items-center justify-center gap-1 text-center tile-press focus-visible:outline-2 focus-visible:outline-[#2F855A] outline-none',
                        pebbleShape,
                        status.pebble
                      )}
                    >
                      <CategoryIcon categoryId={cat.id} className="w-7 h-7" />
                      <span className="font-display text-xs font-bold leading-tight">
                        {cat.name}
                      </span>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 text-[10px] font-extrabold leading-none',
                          status.textColor
                        )}
                      >
                        <span className={cn('w-1.5 h-1.5 rounded-full', status.dot)} />
                        {status.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </section>

            {/* Open Notebook Latest Meal + Editorial Non-Medical Footnote (zero boxes) */}
            <div className="mt-auto pt-2 border-t-2 border-dashed border-[#E6D7BC] space-y-2">
              <section aria-label="Latest meal">
                {latestMeal ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab('journal')}
                    className="w-full py-1 px-1 flex items-center justify-between gap-3 text-left group rounded-xl hover:bg-[#F5EBDA]/50 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide text-[#1F6A47]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#2F855A]" />
                          Latest · {format(parseISO(latestMeal.date), 'MMM d')}
                        </span>
                        <span className="text-[10px] font-bold text-[#938178]">
                          ({meals.length} {meals.length === 1 ? 'meal' : 'meals'})
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#3B2F2F] truncate">
                        {latestMeal.raw_text}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#938178] group-hover:text-[#2F855A] shrink-0 transition-colors" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenNewMeal(null)}
                    className="w-full py-1 px-1 flex items-center justify-between gap-3 text-left group rounded-xl hover:bg-[#F5EBDA]/50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-[#DCF6E6] flex items-center justify-center shrink-0">
                        <Utensils className="w-4 h-4 text-[#2F855A]" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-xs font-bold text-[#3B2F2F]">
                          Add your first meal
                        </p>
                        <p className="text-[11px] font-semibold text-[#6E5D57] truncate">
                          Tap any food or Add Meal — works offline at $0
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#2F855A] shrink-0" />
                  </button>
                )}
              </section>

              {/* Open 1-Line Non-Medical Editorial Footnote */}
              <button
                type="button"
                onClick={() => handleOpenInfo('notice')}
                className="w-full py-0.5 text-[10.5px] text-[#8A5A1E] hover:text-[#5C3A0B] flex items-center justify-center gap-1.5 transition-colors"
              >
                <AlertTriangle className="w-3 h-3 text-[#C26D16] shrink-0" />
                <span>
                  <strong>Journal only</strong> — not medical or food advice.{' '}
                  <span className="underline">Details</span>
                </span>
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === 'journal' && (
          <motion.div
            key="journal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.16 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold text-[#3B2F2F] flex items-center gap-2">
                <ScrollText className="w-4 h-4 text-[#2F855A]" />
                Meal Journal
              </h2>
              <span className="text-xs font-bold text-[#6E5D57] bg-[#F5EBDA] px-3 py-0.5 rounded-full">
                {meals.length} {meals.length === 1 ? 'meal' : 'meals'}
              </span>
            </div>

            {meals.length > 2 && (
              <div className="relative">
                <Search className="w-4 h-4 text-[#938178] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Filter meals by food, sticker, or date..."
                  aria-label="Filter meal history"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white rounded-full text-[#3B2F2F] placeholder:text-[#938178] shadow-[0_2px_0_0_#ECE0CA] focus:outline-none focus:ring-2 focus:ring-[#2F855A]/25"
                />
              </div>
            )}

            <div>
              {meals.length === 0 ? (
                <div className="py-10 px-6 border-y-2 border-dashed border-[#DFD1B8] text-center">
                  <div className="w-12 h-12 bg-[#DCF6E6] rounded-full flex items-center justify-center mx-auto mb-3">
                    <Utensils className="w-5 h-5 text-[#2F855A]" />
                  </div>
                  <p className="font-display text-[#3B2F2F] font-bold text-sm mb-1">
                    No meals in your journal yet
                  </p>
                  <p className="text-xs text-[#6E5D57] mb-4 max-w-xs mx-auto">
                    Jot down what was on the plate — MacroSprout adds nutrient and
                    allergen stickers offline on your device.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleOpenNewMeal(null)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#2F855A] text-white font-display text-xs font-bold playful-btn"
                  >
                    <Plus className="w-4 h-4" />
                    Add First Meal
                  </button>
                </div>
              ) : filteredMeals.length === 0 ? (
                <div className="py-8 border-y-2 border-dashed border-[#DFD1B8] text-center text-xs text-[#6E5D57]">
                  No meals match &ldquo;{historySearch}&rdquo;.
                </div>
              ) : (
                <div className="divide-y-2 divide-dashed divide-[#E6D7BC]">
                  {filteredMeals.map((meal) => (
                    <motion.article
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={meal.id}
                      className="py-3.5 first:pt-1"
                    >
                      <div className="flex justify-between items-center gap-2 mb-1.5">
                        <span className="text-[11px] font-extrabold text-[#1F6A47] bg-[#DCF6E6] px-2.5 py-0.5 rounded-full">
                          {format(parseISO(meal.date), 'MMM d, yyyy')}
                        </span>

                        {pendingDeleteId === meal.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(null)}
                              className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#F5EBDA] text-[#3B2F2F]"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(meal)}
                              className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#C53030] text-white"
                            >
                              Confirm Delete
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleEditMeal(meal)}
                              aria-label={`Edit meal from ${meal.date}`}
                              className="w-10 h-10 flex items-center justify-center rounded-full text-[#6E5D57] hover:text-[#2F855A] hover:bg-[#F5EBDA] transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(meal.id)}
                              aria-label={`Delete meal from ${meal.date}`}
                              className="w-10 h-10 flex items-center justify-center rounded-full text-[#938178] hover:text-[#C53030] hover:bg-[#FFE4DF] transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      <p className="text-sm text-[#3B2F2F] font-bold mb-2 leading-relaxed">
                        {meal.raw_text}
                      </p>

                      {meal.categories_hit.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {meal.categories_hit.map((cat) => (
                            <span
                              key={cat}
                              className={cn(
                                'inline-flex items-center gap-1 text-[10.5px] font-bold text-[#3B2F2F] px-2.5 py-0.5 rounded-full',
                                CATEGORY_HALO[cat]
                              )}
                            >
                              <CategoryIcon categoryId={cat} className="w-3.5 h-3.5" />
                              {cat}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-[#938178] italic">
                          No stickers selected
                        </p>
                      )}
                    </motion.article>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'library' && (
          <motion.div
            key="library"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.16 }}
            className="space-y-7"
          >
            <section>
              <h2 className="font-display text-base font-bold text-[#3B2F2F] mb-1 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#2F855A]" />
                Logged Foods
              </h2>
              <p className="text-xs text-[#6E5D57] mb-3.5">
                Ingredients recorded in your journal and how they were tagged.
              </p>

              {Object.keys(foodLibrary).length > 4 && (
                <div className="relative mb-4">
                  <Search className="w-4 h-4 text-[#938178] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={librarySearch}
                    onChange={(e) => setLibrarySearch(e.target.value)}
                    placeholder="Search logged foods..."
                    aria-label="Search logged foods"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-white rounded-full text-[#3B2F2F] placeholder:text-[#938178] shadow-[0_2px_0_0_#ECE0CA] focus:outline-none focus:ring-2 focus:ring-[#2F855A]/25"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5">
                {filteredFoodLibrary.length === 0 ? (
                  <div className="col-span-full py-7 border-y-2 border-dashed border-[#DFD1B8] text-center text-xs text-[#6E5D57]">
                    {Object.keys(foodLibrary).length === 0
                      ? 'Add meals to build your personal food library.'
                      : `No logged foods match "${librarySearch}".`}
                  </div>
                ) : (
                  filteredFoodLibrary.map(([food, cats]) => (
                    <div
                      key={food}
                      className="py-2.5 border-b border-dashed border-[#E6D7BC]"
                    >
                      <h3 className="font-display font-bold text-sm text-[#3B2F2F] capitalize mb-1.5">
                        {food}
                      </h3>
                      <div className="flex flex-wrap gap-1">
                        {cats.size > 0 ? (
                          Array.from(cats).map((cat) => (
                            <span
                              key={cat}
                              className={cn(
                                'inline-flex items-center gap-1 text-[10px] font-bold text-[#3B2F2F] px-2.5 py-0.5 rounded-full',
                                CATEGORY_HALO[cat]
                              )}
                            >
                              <CategoryIcon categoryId={cat} className="w-3 h-3" />
                              {cat}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10px] text-[#938178] italic">
                            General food
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="space-y-4 pt-4 border-t-2 border-dashed border-[#E6D7BC]">
              <div>
                <h2 className="font-display text-base font-bold text-[#3B2F2F] mb-1 flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-[#2F855A]" />
                  Reference Food Examples &amp; Research
                </h2>
                <p className="text-xs text-[#6E5D57]">
                  General examples for journaling reference only — not dietary or
                  medical recommendations. Expand any item for verified Dutch &amp;
                  German pediatric references.
                </p>
              </div>

              <SourcesOverviewToggle />

              <div className="divide-y-2 divide-dashed divide-[#E6D7BC]">
                {CATEGORIES.map((cat) => (
                  <div
                    key={cat.id}
                    className="py-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            'w-10 h-10 rounded-full flex items-center justify-center shrink-0',
                            CATEGORY_HALO[cat.id]
                          )}
                        >
                          <CategoryIcon categoryId={cat.id} className="w-6 h-6" />
                        </span>
                        <h3 className="font-display font-bold text-sm text-[#3B2F2F]">
                          {cat.name}
                        </h3>
                      </div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wide text-[#6E5D57] bg-[#F5EBDA] px-2.5 py-0.5 rounded-full">
                        {cat.type}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.examples.map((ex) => (
                        <span
                          key={ex}
                          className="text-xs bg-white text-[#3B2F2F] px-2.5 py-0.5 rounded-full font-semibold shadow-[0_1px_0_0_#ECE0CA]"
                        >
                          {ex}
                        </span>
                      ))}
                    </div>
                    <CategoryResearchToggle
                      categoryId={cat.id}
                      categoryName={cat.name}
                    />
                  </div>
                ))}
              </div>
            </section>
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div
            key="settings"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.16 }}
          >
            <SettingsView
              meals={meals}
              settings={settings}
              onUpdateSettings={setSettings}
              onImportBackup={handleImportBackup}
              onClearAllData={handleClearAllData}
              onNotify={(msg) => showToast(msg)}
            />
          </motion.div>
        )}
      </main>

      {/* Toast + Undo Banner (pill-shaped, floating cleanly below header) */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            role="status"
            aria-live="polite"
            className="fixed left-1/2 -translate-x-1/2 top-16 z-30 w-[calc(100%-2rem)] max-w-md"
          >
            <div className="bg-[#3B2F2F] text-[#FFF9EE] px-4 py-2.5 rounded-full shadow-lg flex items-center justify-between gap-3 text-xs font-bold">
              <span>{toastMessage}</span>
              {deletedMealUndo && (
                <button
                  type="button"
                  onClick={handleUndoDelete}
                  className="shrink-0 inline-flex items-center gap-1 font-extrabold text-[#9AE0B6] hover:text-white"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  Undo
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Open Bottom Tab Bar (soft icon pill highlight — zero heavy tab boxes) */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 bg-[#FFF9EE]/95 backdrop-blur-md border-t border-dashed border-[#E6D7BC] z-20 pb-safe"
      >
        <div className="max-w-xl mx-auto px-3 py-1.5 grid grid-cols-4 gap-1">
          {[
            { id: 'dashboard' as TabType, label: 'Home', icon: LayoutGrid },
            { id: 'journal' as TabType, label: 'Journal', icon: ScrollText },
            { id: 'library' as TabType, label: 'Library', icon: BookOpen },
            { id: 'settings' as TabType, label: 'Settings', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`tab-${item.id}`}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 py-1 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-[#2F855A] focus-visible:outline-offset-2 outline-none',
                  active ? 'text-[#1F6A47]' : 'text-[#938178] hover:text-[#3B2F2F]'
                )}
              >
                <span
                  className={cn(
                    'px-4 py-1 rounded-full transition-colors',
                    active ? 'bg-[#DCF6E6]' : 'bg-transparent'
                  )}
                >
                  <Icon className="w-5 h-5" />
                </span>
                <span className="font-display text-[10px] font-bold tracking-wide">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals & Sheets */}
      <MealModal
        isOpen={isModalOpen}
        editingMeal={editingMeal}
        initialCategoryHint={initialCategoryHint}
        recentFoods={recentFoods}
        hasByokKey={Boolean(settings.byokApiKey.trim())}
        byokApiKey={settings.byokApiKey}
        byokModel={settings.byokModel}
        onClose={() => {
          setIsModalOpen(false);
          setEditingMeal(null);
          setInitialCategoryHint(null);
        }}
        onSave={handleSaveMeal}
        onOpenSettingsForKey={() => setActiveTab('settings')}
      />

      <CategoryDetailSheet
        category={selectedCategory}
        targetDays={selectedCategory ? getTargetDays(selectedCategory) : 7}
        lastConsumedLabel={
          selectedCategory ? getStatusStyle(selectedCategory).label : 'Not logged'
        }
        matchingMeals={
          selectedCategory
            ? meals.filter((m) => m.categories_hit.includes(selectedCategory.id))
            : []
        }
        onClose={() => setSelectedCategory(null)}
        onLogForCategory={(cat) => handleOpenNewMeal(cat.id)}
      />

      <DisclaimerModal
        isOpen={isInfoOpen}
        initialTab={infoInitialTab}
        onClose={() => setIsInfoOpen(false)}
        onNotify={(msg) => showToast(msg)}
      />
    </div>
  );
}
