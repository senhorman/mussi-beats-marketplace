import { useState } from "react";
import { Search, SlidersHorizontal, X, ArrowUpDown } from "lucide-react";
import { useI18n } from "../lib/i18n";

export interface FilterState {
  search: string;
  genre: string;
  vibe: string;
  key: string;
  bpmMin: number;
  bpmMax: number;
  maxPrice: number;
  sort: "newest" | "popular" | "bpmAsc" | "bpmDesc" | "priceAsc" | "priceDesc";
  selectedTag: string;
}

interface FilterBarProps {
  filters: FilterState;
  onChange: (f: FilterState) => void;
  genres: string[];
  vibes: string[];
  keys: string[];
  tags: string[];
  totalResults: number;
}

export function FilterBar({
  filters,
  onChange,
  genres,
  vibes,
  keys,
  tags,
  totalResults,
}: FilterBarProps) {
  const { t } = useI18n();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const hasActiveFilters = Boolean(
    filters.search ||
    filters.genre ||
    filters.vibe ||
    filters.key ||
    filters.selectedTag ||
    filters.bpmMin > 0 ||
    filters.bpmMax < 200 ||
    filters.maxPrice < 50000 ||
    filters.sort !== "newest",
  );

  const handleClear = () => {
    onChange({
      search: "",
      genre: "",
      vibe: "",
      key: "",
      bpmMin: 0,
      bpmMax: 200,
      maxPrice: 50000,
      sort: "newest",
      selectedTag: "",
    });
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder={t("search.placeholder")}
            aria-label={t("search.label")}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface/70 border border-border/80 focus:border-primary focus:ring-1 focus:ring-primary text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all shadow-inner"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, search: "" })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative">
            <select
              value={filters.sort}
              onChange={(e) =>
                onChange({ ...filters, sort: e.target.value as FilterState["sort"] })
              }
              className="appearance-none pl-8 pr-8 py-2.5 rounded-xl bg-surface/70 border border-border/80 text-xs font-semibold text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none cursor-pointer"
              aria-label={t("f.sort")}
            >
              <option value="newest">{t("sort.newest")}</option>
              <option value="popular">{t("sort.popular")}</option>
              <option value="bpmAsc">{t("sort.bpmAsc")}</option>
              <option value="bpmDesc">{t("sort.bpmDesc")}</option>
              <option value="priceAsc">{t("sort.priceAsc")}</option>
              <option value="priceDesc">{t("sort.priceDesc")}</option>
            </select>
            <ArrowUpDown className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-colors ${
              showAdvanced || hasActiveFilters
                ? "bg-primary/10 border-primary/40 text-primary"
                : "bg-surface/70 border-border/80 text-muted-foreground hover:text-foreground"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t("f.filters")}</span>
            {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />}
          </button>
        </div>
      </div>

      {showAdvanced && (
        <div className="p-4 rounded-2xl bg-surface/40 border border-border/80 space-y-4 animate-in slide-in-from-top-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                {t("f.genre")}
              </label>
              <select
                value={filters.genre}
                onChange={(e) => onChange({ ...filters, genre: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-xs text-foreground outline-none"
              >
                <option value="">{t("f.any")}</option>
                {genres.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                {t("f.vibe")}
              </label>
              <select
                value={filters.vibe}
                onChange={(e) => onChange({ ...filters, vibe: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-xs text-foreground outline-none"
              >
                <option value="">{t("f.any")}</option>
                {vibes.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                {t("f.key")}
              </label>
              <select
                value={filters.key}
                onChange={(e) => onChange({ ...filters, key: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-xs text-foreground outline-none"
              >
                <option value="">{t("f.any")}</option>
                {keys.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                <span>{t("f.bpm")}</span>
                <span>
                  {filters.bpmMin || 60} - {filters.bpmMax || 180}
                </span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="range"
                  min={60}
                  max={180}
                  step={5}
                  value={filters.bpmMax || 180}
                  onChange={(e) => onChange({ ...filters, bpmMax: Number(e.target.value) })}
                  className="w-full h-1.5 bg-muted rounded appearance-none cursor-pointer accent-primary"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-mono text-muted-foreground mr-1">
            {t("f.results", { n: totalResults })}
          </span>

          {tags.slice(0, 8).map((tag) => {
            const isSelected = filters.selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    selectedTag: isSelected ? "" : tag,
                  })
                }
                className={`text-xs px-2.5 py-1 rounded-full font-mono transition-colors ${
                  isSelected
                    ? "bg-primary text-primary-foreground font-bold shadow-sm"
                    : "bg-surface border border-border/60 text-muted-foreground hover:text-foreground hover:bg-surface/90"
                }`}
              >
                #{tag}
              </button>
            );
          })}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClear}
            className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
          >
            <X className="w-3 h-3" />
            {t("f.clear")}
          </button>
        )}
      </div>
    </div>
  );
}
