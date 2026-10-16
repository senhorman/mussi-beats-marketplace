import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Disc3, AlertCircle, Music2, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import { useCatalog, startingPrice } from "../lib/catalog";
import { useI18n } from "../lib/i18n";
import { BeatRow } from "../components/BeatRow";
import { FilterBar, type FilterState } from "../components/FilterBar";
import { SearchBar } from "../components/SearchBar";
import { LicenseModal } from "../components/LicenseModal";
import type { Beat } from "../lib/types";

const PAGE_SIZE = 10;

const EMPTY_FILTERS: FilterState = {
  search: "",
  genre: "",
  vibe: "",
  key: "",
  bpmMin: 0,
  bpmMax: 200,
  maxPrice: 50000,
  sort: "newest",
  selectedTag: "",
};

export const Route = createFileRoute("/catalog")({
  component: CatalogPage,
});

function pageItems(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const items: (number | "…")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) items.push("…");
  for (let i = start; i <= end; i++) items.push(i);
  if (end < total - 1) items.push("…");
  items.push(total);
  return items;
}

function CatalogPage() {
  const { data: catalog, isLoading, isError, refetch } = useCatalog();
  const { t } = useI18n();

  const [selectedBeatForLicenses, setSelectedBeatForLicenses] = useState<Beat | null>(null);
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const beats = catalog?.beats ?? [];
  const licenses = catalog?.licenses ?? [];
  const isDemo = catalog?.source === "demo";

  const genres = useMemo(
    () => Array.from(new Set(beats.map((b) => b.genre))).filter(Boolean),
    [beats],
  );
  const vibes = useMemo(
    () => Array.from(new Set(beats.map((b) => b.vibe))).filter(Boolean),
    [beats],
  );
  const keys = useMemo(
    () => Array.from(new Set(beats.map((b) => b.musicalKey).filter(Boolean) as string[])),
    [beats],
  );
  const tags = useMemo(() => {
    const set = new Set<string>();
    beats.forEach((b) => b.tags.forEach((tag) => set.add(tag)));
    return Array.from(set);
  }, [beats]);

  const filteredBeats = useMemo(() => {
    return beats
      .filter((beat) => {
        if (filters.search) {
          const q = filters.search.toLowerCase().trim();
          const matchTitle = beat.title.toLowerCase().includes(q);
          const matchGenre = beat.genre.toLowerCase().includes(q);
          const matchVibe = beat.vibe.toLowerCase().includes(q);
          const matchKey = beat.musicalKey?.toLowerCase().includes(q) ?? false;
          const matchTag = beat.tags.some((tag) => tag.toLowerCase().includes(q));
          const matchBpm = beat.bpm.toString().includes(q);
          if (!matchTitle && !matchGenre && !matchVibe && !matchKey && !matchTag && !matchBpm) {
            return false;
          }
        }

        if (filters.genre && beat.genre !== filters.genre) return false;
        if (filters.vibe && beat.vibe !== filters.vibe) return false;
        if (filters.key && beat.musicalKey !== filters.key) return false;
        if (filters.selectedTag && !beat.tags.includes(filters.selectedTag)) return false;
        if (filters.bpmMin > 0 && beat.bpm < filters.bpmMin) return false;
        if (filters.bpmMax < 200 && beat.bpm > filters.bpmMax) return false;

        if (filters.maxPrice < 50000) {
          const price = startingPrice(beat, licenses);
          if (price !== null && price > filters.maxPrice) return false;
        }

        return true;
      })
      .sort((a, b) => {
        switch (filters.sort) {
          case "popular":
            return b.popularity - a.popularity;
          case "bpmAsc":
            return a.bpm - b.bpm;
          case "bpmDesc":
            return b.bpm - a.bpm;
          case "priceAsc":
          case "priceDesc": {
            const pa = startingPrice(a, licenses) ?? Infinity;
            const pb = startingPrice(b, licenses) ?? Infinity;
            return filters.sort === "priceAsc" ? pa - pb : pb - pa;
          }
          case "newest":
          default:
            return new Date(b.releasedAt).getTime() - new Date(a.releasedAt).getTime();
        }
      });
  }, [beats, filters, licenses]);

  const totalPages = Math.max(1, Math.ceil(filteredBeats.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageBeats = filteredBeats.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const updateFilters = (next: FilterState) => {
    setFilters(next);
    setPage(1);
  };

  const goToPage = (n: number) => {
    setPage(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="space-y-5">
        <h1 className="font-display font-black text-3xl sm:text-4xl text-foreground">
          {t("catalog.all")}
        </h1>
        <SearchBar
          value={filters.search}
          onChange={(value) => updateFilters({ ...filters, search: value })}
        />
      </div>

      {isDemo && (
        <div className="p-4 rounded-xl bg-surface/80 border border-warning/30 flex items-start sm:items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2.5">
            <span className="shrink-0 px-2 py-0.5 rounded bg-warning/20 text-warning font-mono font-bold text-[10px] uppercase">
              {t("demo.badge")}
            </span>
            <span>{t("demo.notice")}</span>
          </div>
        </div>
      )}

      <FilterBar
        filters={filters}
        onChange={updateFilters}
        genres={genres}
        vibes={vibes}
        keys={keys}
        tags={tags}
        totalResults={filteredBeats.length}
      />

      {isLoading && (
        <div className="py-20 text-center space-y-3">
          <Disc3 className="w-8 h-8 text-primary animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">{t("catalog.loading")}</p>
        </div>
      )}

      {isError && (
        <div className="py-16 text-center space-y-3 p-6 rounded-2xl bg-destructive/10 border border-destructive/20 max-w-md mx-auto">
          <AlertCircle className="w-8 h-8 text-destructive mx-auto" />
          <h3 className="font-bold text-base text-foreground">{t("catalog.error")}</h3>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface border border-border text-xs font-semibold text-foreground hover:bg-muted"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {t("catalog.retry")}
          </button>
        </div>
      )}

      {!isLoading && !isError && (
        <>
          {pageBeats.length > 0 ? (
            <div className="space-y-2.5">
              {pageBeats.map((beat) => (
                <BeatRow
                  key={beat.id}
                  beat={beat}
                  licenses={licenses}
                  onOpenLicenses={(b) => setSelectedBeatForLicenses(b)}
                />
              ))}
            </div>
          ) : beats.length === 0 ? (
            <div className="py-20 text-center space-y-3 p-8 rounded-2xl bg-surface/30 border border-border/60 max-w-lg mx-auto">
              <Music2 className="w-10 h-10 text-muted-foreground mx-auto stroke-1" />
              <h3 className="font-display font-bold text-lg text-foreground">
                {t("catalog.empty")}
              </h3>
              <p className="text-sm text-muted-foreground">{t("catalog.emptyBody")}</p>
            </div>
          ) : (
            <div className="py-20 text-center space-y-3 p-8 rounded-2xl bg-surface/30 border border-border/60 max-w-lg mx-auto">
              <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto stroke-1" />
              <h3 className="font-display font-bold text-lg text-foreground">
                {t("catalog.noMatch")}
              </h3>
              <p className="text-sm text-muted-foreground">{t("catalog.noMatchBody")}</p>
              <button
                type="button"
                onClick={() => updateFilters(EMPTY_FILTERS)}
                className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90"
              >
                {t("f.clear")}
              </button>
            </div>
          )}

          {totalPages > 1 && (
            <nav
              className="flex items-center justify-center gap-1.5 pt-2 flex-wrap"
              aria-label={t("catalog.page", { n: currentPage })}
            >
              <button
                type="button"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label={t("catalog.prev")}
                className="w-9 h-9 rounded-lg border border-border/80 bg-surface text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors disabled:opacity-40 disabled:pointer-events-none"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {pageItems(currentPage, totalPages).map((item, i) =>
                item === "…" ? (
                  <span key={`ellipsis-${i}`} className="px-2 text-xs text-muted-foreground">
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => goToPage(item)}
                    aria-current={item === currentPage ? "page" : undefined}
                    className={`min-w-9 h-9 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                      item === currentPage
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-surface border-border/80 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {item}
                  </button>
                ),
              )}

              <button
                type="button"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label={t("catalog.next")}
                className="w-9 h-9 rounded-lg border border-border/80 bg-surface text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors disabled:opacity-40 disabled:pointer-events-none"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </nav>
          )}
        </>
      )}

      <LicenseModal
        beat={selectedBeatForLicenses}
        open={Boolean(selectedBeatForLicenses)}
        onClose={() => setSelectedBeatForLicenses(null)}
      />
    </div>
  );
}
