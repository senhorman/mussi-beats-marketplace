import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Disc3, Sparkles, AlertCircle, ArrowDown, Music2, RefreshCw } from "lucide-react";
import { useCatalog, startingPrice } from "../lib/catalog";
import { useI18n } from "../lib/i18n";
import { BeatRow } from "../components/BeatRow";
import { FilterBar, type FilterState } from "../components/FilterBar";
import { LicenseModal } from "../components/LicenseModal";
import type { Beat } from "../lib/types";

export const Route = createFileRoute("/")({
  component: IndexPage,
});

function IndexPage() {
  const { data: catalog, isLoading, isError, refetch } = useCatalog();
  const { t, tl, lang } = useI18n();

  const [selectedBeatForLicenses, setSelectedBeatForLicenses] = useState<Beat | null>(null);

  const [filters, setFilters] = useState<FilterState>({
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

  const beats = catalog?.beats ?? [];
  const licenses = catalog?.licenses ?? [];
  const isDemo = catalog?.source === "demo";

  // Derive filter options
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

  // Featured beats
  const featuredBeats = useMemo(() => beats.filter((b) => b.featured), [beats]);

  // Filter & sort beats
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

  const scrollToCatalog = () => {
    const el = document.getElementById("catalog-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24 border-b border-border/60 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-semibold uppercase tracking-wider animate-in fade-in">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t("hero.eyebrow")}</span>
          </div>

          <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl tracking-tight text-foreground max-w-4xl mx-auto leading-[1.08]">
            {t("hero.title")}
          </h1>

          <p className="max-w-2xl mx-auto text-muted-foreground text-sm sm:text-base md:text-lg leading-relaxed">
            {t("hero.sub")}
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={scrollToCatalog}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-primary text-primary-foreground font-display font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20"
            >
              <Music2 className="w-4 h-4 fill-current" />
              <span>{t("hero.cta")}</span>
              <ArrowDown className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      </section>

      <section
        id="catalog-section"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 scroll-mt-20"
      >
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

        {!filters.search && !filters.selectedTag && featuredBeats.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <h2 className="font-display font-bold text-lg text-foreground tracking-tight">
                {t("catalog.featured")}
              </h2>
            </div>
            <div className="space-y-2.5">
              {featuredBeats.map((beat) => (
                <BeatRow
                  key={`feat-${beat.id}`}
                  beat={beat}
                  licenses={licenses}
                  onOpenLicenses={(b) => setSelectedBeatForLicenses(b)}
                />
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-foreground">{t("catalog.all")}</h2>
          </div>

          <FilterBar
            filters={filters}
            onChange={setFilters}
            genres={genres}
            vibes={vibes}
            keys={keys}
            tags={tags}
            totalResults={filteredBeats.length}
          />
        </div>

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
            {filteredBeats.length > 0 ? (
              <div className="space-y-2.5">
                {filteredBeats.map((beat) => (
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
                  onClick={() =>
                    setFilters({
                      search: "",
                      genre: "",
                      vibe: "",
                      key: "",
                      bpmMin: 0,
                      bpmMax: 200,
                      maxPrice: 50000,
                      sort: "newest",
                      selectedTag: "",
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow hover:bg-primary/90"
                >
                  {t("f.clear")}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <LicenseModal
        beat={selectedBeatForLicenses}
        licenses={licenses}
        open={Boolean(selectedBeatForLicenses)}
        onClose={() => setSelectedBeatForLicenses(null)}
      />
    </div>
  );
}
