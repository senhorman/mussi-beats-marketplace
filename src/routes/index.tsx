import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useEffect, useRef } from "react";
import { Disc3, AlertCircle, Music2, RefreshCw, ArrowRight } from "lucide-react";
import { useCatalog } from "../lib/catalog";
import { useI18n } from "../lib/i18n";
import { BeatRow } from "../components/BeatRow";
import { SearchBar } from "../components/SearchBar";
import { LicenseModal } from "../components/LicenseModal";
import type { Beat } from "../lib/types";

const HOME_LIMIT = 5;
const SWAP_MS = 1500;

export const Route = createFileRoute("/")({
  component: IndexPage,
});

function IndexPage() {
  const { data: catalog, isLoading, isError, refetch } = useCatalog();
  const { t } = useI18n();

  const [selectedBeatForLicenses, setSelectedBeatForLicenses] = useState<Beat | null>(null);
  const [search, setSearch] = useState("");
  const [frame, setFrame] = useState(0);
  const [tilt, setTilt] = useState(-1);
  const heroVideoRef = useRef<HTMLVideoElement>(null);

  const beats = catalog?.beats ?? [];
  const licenses = catalog?.licenses ?? [];
  const isDemo = catalog?.source === "demo";

  const featuredBeats = useMemo(() => beats.filter((b) => b.featured), [beats]);

  const filteredBeats = useMemo(() => {
    const q = search.toLowerCase().trim();
    return beats
      .filter((beat) => {
        if (!q) return true;
        return (
          beat.title.toLowerCase().includes(q) ||
          beat.genre.toLowerCase().includes(q) ||
          beat.vibe.toLowerCase().includes(q) ||
          (beat.musicalKey?.toLowerCase().includes(q) ?? false) ||
          beat.tags.some((tag) => tag.toLowerCase().includes(q)) ||
          beat.bpm.toString().includes(q)
        );
      })
      .sort((a, b) => new Date(b.releasedAt).getTime() - new Date(a.releasedAt).getTime());
  }, [beats, search]);

  const visibleBeats = filteredBeats.slice(0, HOME_LIMIT);

  useEffect(() => {
    const frameId = setInterval(() => setFrame((f) => (f === 0 ? 1 : 0)), SWAP_MS);
    const tiltId = setInterval(() => setTilt((t) => (t < 0 ? 1 : -1)), 650);
    return () => {
      clearInterval(frameId);
      clearInterval(tiltId);
    };
  }, []);

  useEffect(() => {
    const el = heroVideoRef.current;
    if (!el) return;

    const tryPlay = () => {
      void el.play().catch(() => {});
    };

    function removeInteract() {
      window.removeEventListener("pointerdown", onInteract);
      window.removeEventListener("touchstart", onInteract);
      window.removeEventListener("keydown", onInteract);
      window.removeEventListener("scroll", onInteract);
    }
    function onInteract() {
      tryPlay();
      removeInteract();
    }

    tryPlay();
    el.addEventListener("canplay", tryPlay);
    el.addEventListener("loadeddata", tryPlay);

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) tryPlay();
        else el.pause();
      },
      { threshold: 0.01 },
    );
    io.observe(el);

    window.addEventListener("pointerdown", onInteract, { passive: true });
    window.addEventListener("touchstart", onInteract, { passive: true });
    window.addEventListener("keydown", onInteract);
    window.addEventListener("scroll", onInteract, { passive: true });

    return () => {
      io.disconnect();
      el.removeEventListener("canplay", tryPlay);
      el.removeEventListener("loadeddata", tryPlay);
      removeInteract();
    };
  }, []);

  const scrollToCatalog = () => {
    const el = document.getElementById("catalog-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24 border-b border-border/60">
        {/* Background video, faded into the page background from the bottom up */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <video
            ref={heroVideoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            poster="/hero-poster.webp"
            onEnded={(event) => {
              const el = event.currentTarget;
              el.currentTime = 0;
              void el.play().catch(() => {});
            }}
            className="h-full w-full object-cover object-[50%_35%] opacity-20"
          >
            <source src="/hero.mp4" type="video/mp4" />
            <source src="/hero.webm" type="video/webm" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl tracking-tight text-foreground max-w-4xl mx-auto leading-[1.08]">
            {t("hero.title")}
          </h1>

          <p className="max-w-2xl mx-auto text-muted-foreground text-sm sm:text-base md:text-lg leading-relaxed">
            {t("hero.sub")}
          </p>

          <div className="pt-2 max-w-xl mx-auto w-full">
            <SearchBar value={search} onChange={setSearch} onSubmit={scrollToCatalog} />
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

        {!search && featuredBeats.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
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
                {visibleBeats.map((beat) => (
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
                  onClick={() => setSearch("")}
                  className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90"
                >
                  {t("f.clear")}
                </button>
              </div>
            )}

            {beats.length > 0 && (
              <div className="pt-4 flex justify-center">
                <Link
                  to="/catalog"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border/80 hover:bg-surface text-sm font-semibold text-foreground transition-colors"
                >
                  <span>{t("home.moreBeats")}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </>
        )}
      </section>

      <section className="border-t border-border/60 pt-16 pb-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <h2
            className="font-brand font-black text-4xl sm:text-6xl md:text-7xl tracking-tight text-foreground"
            style={{
              transform: `rotate(${tilt}deg)`,
              transformOrigin: "center",
              willChange: "transform",
            }}
          >
            {t("about.headline")}
          </h2>

          <div
            className="relative mx-auto w-72 h-72 sm:w-96 sm:h-96"
            style={{
              transform: `translateY(${frame === 0 ? "-2%" : "2%"}) rotate(${frame === 0 ? "-0.5deg" : "0.5deg"})`,
              transition: `transform ${SWAP_MS}ms ease-in-out`,
              willChange: "transform",
            }}
          >
            <img
              src="/me1.webp"
              alt="Naamã Gabriel"
              loading="lazy"
              decoding="async"
              width={768}
              height={768}
              style={{ opacity: frame === 0 ? 1 : 0 }}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <img
              src="/me2.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              width={768}
              height={768}
              style={{ opacity: frame === 1 ? 1 : 0 }}
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-muted-foreground leading-relaxed">
            {t("about.bio")}
          </p>

          <a
            href="https://www.instagram.com/mussy.wav/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 py-1 text-base font-semibold text-primary hover:opacity-80 transition-opacity"
          >
            <svg
              className="w-5 h-5 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
            <span className="underline underline-offset-4">Instagram</span>
          </a>
        </div>
      </section>

      <LicenseModal
        beat={selectedBeatForLicenses}
        open={Boolean(selectedBeatForLicenses)}
        onClose={() => setSelectedBeatForLicenses(null)}
      />
    </div>
  );
}
