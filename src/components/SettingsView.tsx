import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Upload,
  Trash2,
  KeyRound,
  Eye,
  EyeOff,
  RotateCcw,
  ShieldCheck,
  FileSpreadsheet,
  Sliders,
} from 'lucide-react';
import {
  CATEGORIES,
  DEFAULT_SETTINGS,
  type AppSettings,
  type CategoryId,
  type Meal,
} from '../types';
import {
  createBackupJson,
  createMealsCsv,
  parseBackupJson,
} from '../services/storage';
import { CategoryIcon, CATEGORY_HALO } from './CategoryIcon';
import { cn } from '../lib/utils';

interface SettingsViewProps {
  meals: Meal[];
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onImportBackup: (
    meals: Meal[],
    customIntervals: Partial<Record<CategoryId, number>>
  ) => void;
  onClearAllData: () => void;
  onNotify: (message: string) => void;
}

const BYOK_MODELS = [
  { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite (Lowest cost)' },
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
];

export function SettingsView({
  meals,
  settings,
  onUpdateSettings,
  onImportBackup,
  onClearAllData,
  onNotify,
}: SettingsViewProps) {
  const [showKey, setShowKey] = useState(false);
  const [apiKeyDraft, setApiKeyDraft] = useState(settings.byokApiKey);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerDownload = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const json = createBackupJson(meals, settings);
    const stamp = new Date().toISOString().slice(0, 10);
    triggerDownload(json, `macrosprout-backup-${stamp}.json`, 'application/json');
    onNotify('Backup exported (API key excluded for safety).');
  };

  const handleExportCsv = () => {
    const csv = createMealsCsv(meals);
    const stamp = new Date().toISOString().slice(0, 10);
    triggerDownload(csv, `macrosprout-meals-${stamp}.csv`, 'text/csv;charset=utf-8');
    onNotify('CSV meal log exported.');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const { meals: importedMeals, customIntervals } = parseBackupJson(text);
      onImportBackup(importedMeals, customIntervals);
      onNotify(`Imported ${importedMeals.length} meal log(s).`);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Could not read backup file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveApiKey = () => {
    onUpdateSettings({
      ...settings,
      byokApiKey: apiKeyDraft.trim(),
    });
    onNotify(
      apiKeyDraft.trim()
        ? 'Personal Gemini API key saved locally on this device.'
        : 'Personal Gemini API key removed.'
    );
  };

  const handleIntervalChange = (categoryId: CategoryId, value: string) => {
    const num = Number(value);
    if (!Number.isFinite(num)) return;
    const clamped = Math.max(1, Math.min(30, Math.round(num)));
    onUpdateSettings({
      ...settings,
      customIntervals: {
        ...settings.customIntervals,
        [categoryId]: clamped,
      },
    });
  };

  const handleResetIntervals = () => {
    onUpdateSettings({
      ...settings,
      customIntervals: {},
    });
    onNotify('Reminder intervals reset to defaults.');
  };

  return (
    <div className="space-y-6">
      {/* Important Non-Medical Disclaimer — editorial left-stripe callout instead of heavy 4-sided box */}
      <section className="bg-[#FFF4D6]/85 border-l-4 border-[#E09F3E] rounded-r-2xl px-4 py-3.5">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-sm font-bold text-[#78350F] mb-1">
              Important Medical &amp; Food Disclaimer
            </h2>
            <p className="text-xs text-[#5C3A0B] leading-relaxed">
              MacroSprout is a personal meal-logging journal only. It is{' '}
              <strong>in no way food advice, nutritional guidance, or medical advice</strong>,
              and must never be used to diagnose, treat, prevent, or manage food
              allergies or infant/toddler diets. Always rely on advice from
              qualified healthcare professionals and authorized medical and
              childcare organizations.
            </p>
            <div className="mt-2.5 flex items-center gap-4 text-xs font-bold text-[#78350F]">
              <a href="./privacy.html" target="_blank" rel="noreferrer" className="underline hover:text-[#B45309]">
                Privacy Policy
              </a>
              <a href="./support.html" target="_blank" rel="noreferrer" className="underline hover:text-[#B45309]">
                Support
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Personal Reminder Cadence — open canvas grid (no outer box) */}
      <section className="pt-4 border-t-2 border-dashed border-[#E8DAC0]">
        <div className="flex items-center justify-between gap-2 mb-1">
          <h2 className="font-display text-base font-bold text-[#3B2F2F] flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#2F855A]" />
            Personal Journal Cadence
          </h2>
          {Object.keys(settings.customIntervals).length > 0 && (
            <button
              type="button"
              onClick={handleResetIntervals}
              className="text-xs font-bold text-[#6E5D57] hover:text-[#2F855A] flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
        <p className="text-xs text-[#6E5D57] mb-4 leading-relaxed">
          Customize how many days before a food highlights as a gentle reminder.
          These are editable journaling preferences, not medical schedules.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2">
          {CATEGORIES.map((cat) => {
            const currentDays =
              settings.customIntervals[cat.id] ?? cat.defaultIntervalDays;
            return (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-2 py-1.5 border-b border-[#EFE3CC]"
              >
                <label
                  htmlFor={`interval-${cat.id}`}
                  className="text-xs font-bold text-[#3B2F2F] flex items-center gap-2.5"
                >
                  <span
                    className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center shrink-0',
                      CATEGORY_HALO[cat.id]
                    )}
                  >
                    <CategoryIcon categoryId={cat.id} className="w-4.5 h-4.5" />
                  </span>
                  {cat.name}
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id={`interval-${cat.id}`}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={30}
                    value={currentDays}
                    onChange={(e) => handleIntervalChange(cat.id, e.target.value)}
                    className="w-14 min-h-9 text-center text-xs font-bold bg-white rounded-full py-1.5 text-[#3B2F2F] shadow-[0_2px_0_0_#ECE0CA] focus:outline-none focus:ring-2 focus:ring-[#2F855A]/25"
                  />
                  <span className="text-[11px] font-semibold text-[#6E5D57]">days</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Optional BYOK Gemini API Key — open section */}
      <section className="pt-5 border-t-2 border-dashed border-[#E8DAC0]">
        <h2 className="font-display text-base font-bold text-[#3B2F2F] flex items-center gap-2 mb-1">
          <KeyRound className="w-4 h-4 text-[#2F855A]" />
          Optional AI Tagging (Bring Your Own Key)
        </h2>
        <p className="text-xs text-[#6E5D57] mb-4 leading-relaxed">
          MacroSprout works <strong className="text-[#3B2F2F]">100% free and offline</strong> using its
          built-in food dictionary. If you want optional AI tagging for unusual
          or complex recipes, you can enter your own Google AI Studio Gemini API
          key below. Your key stays strictly on this device and is only used to
          classify food tags (never to generate medical or food advice).
        </p>

        <div className="space-y-3">
          <div>
            <label
              htmlFor="byok-api-key"
              className="block text-xs font-bold text-[#6E5D57] uppercase tracking-wide mb-1.5"
            >
              Personal Gemini API Key (Optional)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  id="byok-api-key"
                  type={showKey ? 'text' : 'password'}
                  value={apiKeyDraft}
                  onChange={(e) => setApiKeyDraft(e.target.value)}
                  placeholder="AIza..."
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full pr-11 pl-4 py-2.5 text-sm bg-white rounded-full text-[#3B2F2F] placeholder:text-[#938178] shadow-[0_2px_0_0_#ECE0CA] focus:outline-none focus:ring-2 focus:ring-[#2F855A]/25"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  aria-label={showKey ? 'Hide API key' : 'Show API key'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full text-[#938178] hover:text-[#3B2F2F]"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <button
                type="button"
                onClick={handleSaveApiKey}
                className="px-5 py-2.5 rounded-full bg-[#2F855A] text-white font-display text-xs font-bold playful-btn shrink-0"
              >
                Save Key
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="byok-model"
              className="block text-xs font-bold text-[#6E5D57] uppercase tracking-wide mb-1.5"
            >
              Gemini Model
            </label>
            <select
              id="byok-model"
              value={settings.byokModel || DEFAULT_SETTINGS.byokModel}
              onChange={(e) =>
                onUpdateSettings({ ...settings, byokModel: e.target.value })
              }
              className="w-full px-4 py-2.5 text-sm bg-white rounded-full text-[#3B2F2F] font-semibold shadow-[0_2px_0_0_#ECE0CA] focus:outline-none focus:ring-2 focus:ring-[#2F855A]/25"
            >
              {BYOK_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Privacy & Data Management — open section */}
      <section className="pt-5 border-t-2 border-dashed border-[#E8DAC0]">
        <div className="flex items-center justify-between gap-2 mb-1">
          <h2 className="font-display text-base font-bold text-[#3B2F2F] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2F855A]" />
            Data &amp; Privacy
          </h2>
          <span className="text-[11px] font-bold text-[#1F6A47] bg-[#DCF6E6] px-2.5 py-0.5 rounded-full">
            {meals.length} {meals.length === 1 ? 'log' : 'logs'} on device
          </span>
        </div>
        <p className="text-xs text-[#6E5D57] mb-4 leading-relaxed">
          All entries are stored strictly on this device. No personal details,
          accounts, or analytics are collected. Export a backup before changing
          devices.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-4">
          <button
            type="button"
            onClick={handleExportJson}
            className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-full bg-white hover:bg-[#F5EBDA] shadow-[0_2px_0_0_#ECE0CA] text-xs font-bold text-[#3B2F2F] transition-colors"
          >
            <Download className="w-4 h-4 text-[#2F855A]" />
            Export JSON
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-full bg-white hover:bg-[#F5EBDA] shadow-[0_2px_0_0_#ECE0CA] text-xs font-bold text-[#3B2F2F] transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#2F855A]" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-full bg-white hover:bg-[#F5EBDA] shadow-[0_2px_0_0_#ECE0CA] text-xs font-bold text-[#3B2F2F] transition-colors"
          >
            <Upload className="w-4 h-4 text-[#2F855A]" />
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Import MacroSprout JSON backup"
          />
        </div>

        {importError && (
          <div className="mb-4 p-3 rounded-2xl bg-[#FFE4DF] text-xs text-[#8F2D24] font-semibold">
            {importError}
          </div>
        )}

        <div className="pt-2">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full py-2.5 px-4 rounded-full bg-[#FFE4DF]/75 hover:bg-[#FFE4DF] text-[#9E2A2B] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete All Local Data
            </button>
          ) : (
            <div className="p-4 rounded-3xl bg-[#FFE4DF] space-y-3">
              <p className="text-xs text-[#7F1D1D] font-semibold">
                This permanently erases all meal logs, custom intervals, and any
                saved API key from this device. Export a backup first if needed.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 py-2 rounded-full bg-white text-xs font-bold text-[#3B2F2F]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onClearAllData();
                  }}
                  className="flex-1 py-2 rounded-full bg-[#C53030] hover:bg-[#9B2C2C] text-xs font-bold text-white"
                >
                  Yes, Erase Everything
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
