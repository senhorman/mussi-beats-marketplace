import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Disc3,
  Plus,
  Edit2,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  LogOut,
  Upload,
  ShieldCheck,
  ExternalLink,
  Star,
  Video,
  Save,
  Download,
  Link2,
  Check,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useCatalog } from "../../lib/catalog";
import { useI18n } from "../../lib/i18n";
import { formatUSD } from "../../lib/money";
import { CoverArt } from "../../components/CoverArt";
import type { Beat, FileKind, License } from "../../lib/types";
import { parseYoutubeId } from "../../lib/youtube";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  assignShortCode,
  deleteBeat,
  fetchAllBeatsAdmin,
  imageFileToDataUrl,
  isCurrentUserAdmin,
  saveBeat,
} from "../../lib/beats-db";
import { generateShortCode, productUrl, shortUrl } from "../../lib/shortlink";

export const Route = createFileRoute("/admin/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin — Mussy" },
      {
        name: "description",
        content: "Manage beats, prices and Payhip links for the Mussy store.",
      },
      { property: "og:title", content: "Admin — Mussy" },
      {
        property: "og:description",
        content: "Manage beats, prices and Payhip links for the Mussy store.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  const { data: catalog } = useCatalog();
  const { t, tl, lang } = useI18n();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<"summary" | "beats" | "licenses" | "setup">("beats");
  const [beatsList, setBeatsList] = useState<Beat[]>([]);
  const [licensesList, setLicensesList] = useState<License[]>([]);
  const [editingBeat, setEditingBeat] = useState<Partial<Beat> | null>(null);
  const [tagsText, setTagsText] = useState("");
  const [priceText, setPriceText] = useState("");
  const [saving, setSaving] = useState(false);
  const [ready, setReady] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const reload = async () => {
    try {
      setBeatsList(await fetchAllBeatsAdmin());
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao carregar beats");
    }
    queryClient.invalidateQueries({ queryKey: ["catalog"] });
  };

  const persist = async (beat: Beat, msg: string) => {
    try {
      await saveBeat(beat);
      toast.success(msg);
      await reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao salvar");
    }
  };

  const openEditor = (b: Partial<Beat>) => {
    setEditingBeat(b);
    setTagsText((b.tags ?? []).join(", "));
    setPriceText(b.priceCents ? (b.priceCents / 100).toFixed(2) : "");
  };

  const handleCoverFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await imageFileToDataUrl(file);
      setEditingBeat((prev) => (prev ? { ...prev, coverUrl: dataUrl } : prev));
    } catch {
      toast.error(lang === "pt" ? "Imagem inválida." : "Invalid image.");
    }
  };

  const setDownloadLink = (kind: FileKind, value: string) => {
    setEditingBeat((prev) =>
      prev ? { ...prev, downloads: { ...(prev.downloads ?? {}), [kind]: value } } : prev,
    );
  };

  useEffect(() => {
    (async () => {
      if (!(await isCurrentUserAdmin())) {
        navigate({ to: "/admin/login" });
        return;
      }
      setReady(true);
      await reload();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (catalog) setLicensesList(catalog.licenses);
  }, [catalog]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.info(lang === "pt" ? "Sessão encerrada." : "Logged out.");
    navigate({ to: "/admin/login", replace: true });
  };

  const publishedCount = beatsList.filter((b) => b.status === "published").length;
  const draftsCount = beatsList.filter((b) => b.status === "draft").length;

  const handleTogglePublish = (beatId: string) => {
    const b = beatsList.find((x) => x.id === beatId);
    if (!b) return;
    const status = b.status === "published" ? "draft" : "published";
    persist({ ...b, status }, status === "published" ? "Beat publicado!" : "Beat despublicado.");
  };

  const handleToggleFeatured = (beatId: string) => {
    const b = beatsList.find((x) => x.id === beatId);
    if (!b) return;
    persist(
      { ...b, featured: !b.featured },
      b.featured ? "Destaque removido" : "Beat em destaque!",
    );
  };

  const handleDuplicateBeat = (beat: Beat) => {
    persist(
      {
        ...beat,
        id: `beat_${Date.now()}`,
        slug: `${beat.slug}-copy`,
        title: `${beat.title} (Copy)`,
        status: "draft",
        featured: false,
        shortCode: undefined,
      },
      "Beat duplicado como rascunho!",
    );
  };

  const handleDeleteBeat = async (beatId: string) => {
    if (!window.confirm("Tem certeza que deseja excluir este beat?")) return;
    try {
      await deleteBeat(beatId);
      toast.success("Beat removido.");
      await reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao excluir");
    }
  };

  const copyValue = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(key);
      toast.success(lang === "pt" ? "Link copiado!" : "Link copied!");
      setTimeout(() => setCopiedId((c) => (c === key ? null : c)), 1800);
    } catch {
      toast.error(lang === "pt" ? "Não foi possível copiar." : "Couldn't copy.");
    }
  };

  const handleCopyLink = (beat: Beat) => {
    void copyValue(beat.shortCode ? shortUrl(beat.shortCode) : productUrl(beat.slug), beat.id);
  };

  const handleGenerateAllLinks = async () => {
    const missing = beatsList.filter((b) => b.status === "published" && !b.shortCode);
    if (!missing.length) {
      toast.info(
        lang === "pt"
          ? "Todos os beats já têm link curto."
          : "All beats already have a short link.",
      );
      return;
    }
    const taken = beatsList.map((b) => b.shortCode).filter(Boolean) as string[];
    let count = 0;
    for (const b of missing) {
      const code = generateShortCode(taken);
      taken.push(code);
      try {
        await assignShortCode({ ...b, shortCode: code }, code);
        count++;
      } catch {
        /* ignore individual failures */
      }
    }
    await reload();
    toast.success(
      lang === "pt"
        ? `${count} link(s) de divulgação gerado(s).`
        : `${count} promo link(s) generated.`,
    );
  };

  const handleSaveBeat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBeat) return;
    if (!editingBeat.title || !editingBeat.slug) {
      toast.error("Informe título e slug.");
      return;
    }
    const payhip = (editingBeat.payhipUrl ?? "").trim();
    if (payhip && !/^https:\/\/(www\.)?payhip\.com\//i.test(payhip)) {
      toast.error("O link do Payhip deve começar com https://payhip.com/");
      return;
    }
    const price = Math.round(parseFloat(priceText.replace(",", ".")) * 100);
    const tags = tagsText
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 12);
    const beat: Beat = {
      description: { en: "Original instrumental by Mussy.", pt: "Beat autoral por Mussy." },
      genre: "Trap",
      vibe: "Dark",
      bpm: 140,
      durationSec: 180,
      releasedAt: new Date().toISOString(),
      coverHue: 125,
      popularity: 50,
      ...(editingBeat as object),
      id: editingBeat.id ?? `beat_${Date.now()}`,
      slug: editingBeat.slug
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]+/g, "-"),
      title: editingBeat.title.trim(),
      tags,
      featured: Boolean(editingBeat.featured),
      status: editingBeat.status || "published",
      payhipUrl: payhip || undefined,
      priceCents: Number.isFinite(price) && price > 0 ? price : undefined,
      shortCode:
        editingBeat.shortCode ||
        generateShortCode(beatsList.map((b) => b.shortCode).filter(Boolean) as string[]),
    };
    setSaving(true);
    await persist(beat, editingBeat.id ? "Beat atualizado!" : "Novo beat cadastrado!");
    setSaving(false);
    setEditingBeat(null);
  };

  if (!ready) {
    return <div className="p-12 text-center text-sm text-muted-foreground">Carregando…</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-surface/50 border border-border/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center text-primary">
            <Disc3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display font-black text-xl text-foreground flex items-center gap-2">
              <span>Mussy STUDIO ADMIN</span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30">
                PRODUCER
              </span>
            </h1>
            <p className="text-xs text-muted-foreground">
              {lang === "pt"
                ? "Gerenciamento completo de beats, licenças e vendas"
                : "Complete management of beats, licenses and sales"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            to="/"
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-surface hover:bg-muted text-foreground border border-border flex items-center gap-1.5 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{lang === "pt" ? "Ver Loja Pública" : "View Public Store"}</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/20 flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{lang === "pt" ? "Sair" : "Logout"}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border/80 pb-3 overflow-x-auto text-xs font-bold">
        <button
          type="button"
          onClick={() => setActiveTab("summary")}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeTab === "summary"
              ? "bg-primary text-primary-foreground shadow"
              : "text-muted-foreground hover:text-foreground bg-surface/40 hover:bg-surface"
          }`}
        >
          {lang === "pt" ? "Visão Geral" : "Overview"}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("beats")}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeTab === "beats"
              ? "bg-primary text-primary-foreground shadow"
              : "text-muted-foreground hover:text-foreground bg-surface/40 hover:bg-surface"
          }`}
        >
          {lang === "pt" ? `Beats (${beatsList.length})` : `Beats (${beatsList.length})`}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("licenses")}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeTab === "licenses"
              ? "bg-primary text-primary-foreground shadow"
              : "text-muted-foreground hover:text-foreground bg-surface/40 hover:bg-surface"
          }`}
        >
          {lang === "pt" ? "Licenças & Preços" : "Licenses & Pricing"}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("setup")}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeTab === "setup"
              ? "bg-primary text-primary-foreground shadow"
              : "text-muted-foreground hover:text-foreground bg-surface/40 hover:bg-surface"
          }`}
        >
          {lang === "pt" ? "Vendas & Configurações" : "Sales & Setup"}
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === "summary" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-surface/50 border border-border/80 space-y-1">
              <span className="text-xs text-muted-foreground font-mono uppercase">
                {lang === "pt" ? "Beats Publicados" : "Published Beats"}
              </span>
              <p className="font-display font-black text-3xl text-primary">{publishedCount}</p>
            </div>
            <div className="p-5 rounded-2xl bg-surface/50 border border-border/80 space-y-1">
              <span className="text-xs text-muted-foreground font-mono uppercase">
                {lang === "pt" ? "Rascunhos / Privados" : "Drafts / Private"}
              </span>
              <p className="font-display font-black text-3xl text-foreground">{draftsCount}</p>
            </div>
            <div className="p-5 rounded-2xl bg-surface/50 border border-border/80 space-y-1">
              <span className="text-xs text-muted-foreground font-mono uppercase">
                {lang === "pt" ? "Total de Beats" : "Total Beats"}
              </span>
              <p className="font-display font-black text-3xl text-foreground">{beatsList.length}</p>
            </div>
            <div className="p-5 rounded-2xl bg-surface/50 border border-border/80 space-y-1">
              <span className="text-xs text-muted-foreground font-mono uppercase">
                {lang === "pt" ? "Em Destaque" : "Featured"}
              </span>
              <p className="font-display font-black text-3xl text-primary">
                {beatsList.filter((b) => b.featured).length}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Beats Tab */}
      {activeTab === "beats" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-foreground">
              {lang === "pt" ? "Catálogo de Beats" : "Beats Catalog"}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleGenerateAllLinks}
                className="px-4 py-2 rounded-xl bg-surface hover:bg-muted border border-border text-foreground font-display font-bold text-xs transition-all flex items-center gap-2"
                title={
                  lang === "pt"
                    ? "Gerar links curtos para todos os beats publicados"
                    : "Generate short links for every published beat"
                }
              >
                <Link2 className="w-4 h-4" />
                <span>{lang === "pt" ? "Gerar links" : "Generate links"}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openEditor({
                    title: "",
                    slug: "",
                    genre: "Trap",
                    vibe: "Dark",
                    bpm: 140,
                    musicalKey: "C min",
                    durationSec: 180,
                    tags: [],
                    coverHue: 125,
                    status: "published",
                    featured: false,
                  })
                }
                className="px-4 py-2 rounded-xl bg-primary text-primary-foreground font-display font-bold text-xs hover:scale-105 active:scale-95 transition-all shadow-md flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === "pt" ? "Adicionar Beat" : "Add New Beat"}</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {beatsList.map((beat) => (
              <div
                key={beat.id}
                className="p-4 rounded-2xl bg-surface/40 border border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <CoverArt
                    title={beat.title}
                    hue={beat.coverHue}
                    coverUrl={beat.coverUrl}
                    size="md"
                    className="w-12 h-12 rounded-xl shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-base text-foreground truncate">
                        {beat.title}
                      </span>
                      <span
                        className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full font-bold ${
                          beat.status === "published"
                            ? "bg-primary/20 text-primary border border-primary/30"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {beat.status}
                      </span>
                      {beat.featured && (
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                          {t("catalog.featured")}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center gap-2 pt-0.5">
                      <span>{beat.genre}</span>
                      <span>•</span>
                      <span>{beat.bpm} BPM</span>
                      <span>•</span>
                      <span>{beat.musicalKey || "—"}</span>
                      <span>•</span>
                      <span className="font-mono">/p/{beat.slug}</span>
                      {beat.shortCode && (
                        <>
                          <span>•</span>
                          <span className="font-mono text-primary/80">/s/{beat.shortCode}</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopyLink(beat)}
                    className="p-2 rounded-lg bg-surface hover:bg-muted border border-border text-muted-foreground hover:text-foreground transition-colors"
                    title={lang === "pt" ? "Copiar link de divulgação" : "Copy promo link"}
                  >
                    {copiedId === beat.id ? (
                      <Check className="w-4 h-4 text-primary" />
                    ) : (
                      <Link2 className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(beat.id)}
                    className={`p-2 rounded-lg border text-xs transition-colors ${
                      beat.featured
                        ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                        : "bg-surface border-border text-muted-foreground hover:text-foreground"
                    }`}
                    title="Destacar beat"
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(beat.id)}
                    className="p-2 rounded-lg bg-surface hover:bg-muted border border-border text-muted-foreground hover:text-foreground transition-colors"
                    title={beat.status === "published" ? "Despublicar" : "Publicar"}
                  >
                    {beat.status === "published" ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicateBeat(beat)}
                    className="p-2 rounded-lg bg-surface hover:bg-muted border border-border text-muted-foreground hover:text-foreground transition-colors"
                    title="Duplicar"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditor(beat)}
                    className="p-2 rounded-lg bg-surface hover:bg-muted border border-border text-muted-foreground hover:text-foreground transition-colors"
                    title="Editar"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBeat(beat.id)}
                    className="p-2 rounded-lg bg-surface hover:bg-destructive/10 border border-border text-muted-foreground hover:text-destructive transition-colors"
                    title="Excluir"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Beat Edit Modal */}
      {editingBeat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-foreground">
                {editingBeat.id
                  ? lang === "pt"
                    ? "Editar Beat"
                    : "Edit Beat"
                  : lang === "pt"
                    ? "Novo Beat"
                    : "New Beat"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingBeat(null)}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveBeat} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Título do Beat *</label>
                  <input
                    type="text"
                    required
                    value={editingBeat.title || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditingBeat((prev) => ({
                        ...prev,
                        title: val,
                        slug: prev?.id ? prev.slug || "" : val.toLowerCase().replace(/\s+/g, "-"),
                      }));
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-foreground outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Slug da URL *</label>
                  <input
                    type="text"
                    required
                    value={editingBeat.slug || ""}
                    onChange={(e) => setEditingBeat({ ...editingBeat, slug: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-foreground outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Gênero</label>
                  <input
                    type="text"
                    value={editingBeat.genre || ""}
                    onChange={(e) => setEditingBeat({ ...editingBeat, genre: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-foreground outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">BPM</label>
                  <input
                    type="number"
                    value={editingBeat.bpm || 140}
                    onChange={(e) =>
                      setEditingBeat({ ...editingBeat, bpm: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-foreground outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Preço (USD)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={priceText}
                    onChange={(e) => setPriceText(e.target.value)}
                    placeholder="29.99"
                    className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-foreground outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">
                    Tags (separadas por vírgula)
                  </label>
                  <input
                    type="text"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="trap, dark, drake type beat"
                    className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-foreground outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Link do Payhip (compra)</label>
                <input
                  type="url"
                  value={editingBeat.payhipUrl || ""}
                  onChange={(e) => setEditingBeat({ ...editingBeat, payhipUrl: e.target.value })}
                  placeholder="https://payhip.com/b/XXXX"
                  className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-foreground outline-none font-mono"
                />
              </div>

              <div className="p-4 rounded-xl bg-surface/50 border border-border/80 space-y-3">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <Link2 className="w-4 h-4 text-primary" />
                  {lang === "pt" ? "Divulgação" : "Promotion"}
                </span>

                {editingBeat.slug ? (
                  <>
                    <div className="space-y-1">
                      <label className="text-[11px] uppercase font-mono text-muted-foreground">
                        {lang === "pt" ? "Página do produto" : "Product page"}
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          readOnly
                          value={productUrl(editingBeat.slug)}
                          onFocus={(e) => e.target.select()}
                          className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-surface border border-border text-foreground outline-none font-mono text-[11px]"
                        />
                        <button
                          type="button"
                          onClick={() => void copyValue(productUrl(editingBeat.slug ?? ""), "prod")}
                          className="shrink-0 px-3 py-2 rounded-lg bg-surface hover:bg-muted border border-border text-[11px] font-semibold text-foreground"
                          title={lang === "pt" ? "Copiar" : "Copy"}
                        >
                          {copiedId === "prod" ? (
                            <Check className="w-3.5 h-3.5 text-primary" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] uppercase font-mono text-muted-foreground">
                        {lang === "pt" ? "Link curto" : "Short link"}
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          readOnly
                          value={
                            editingBeat.shortCode
                              ? shortUrl(editingBeat.shortCode)
                              : lang === "pt"
                                ? "Gerado ao salvar"
                                : "Generated on save"
                          }
                          onFocus={(e) => e.target.select()}
                          className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-surface border border-border text-foreground outline-none font-mono text-[11px]"
                        />
                        <button
                          type="button"
                          disabled={!editingBeat.shortCode}
                          onClick={() =>
                            void copyValue(shortUrl(editingBeat.shortCode ?? ""), "short")
                          }
                          className="shrink-0 px-3 py-2 rounded-lg bg-surface hover:bg-muted border border-border text-[11px] font-semibold text-foreground disabled:opacity-50"
                          title={lang === "pt" ? "Copiar" : "Copy"}
                        >
                          {copiedId === "short" ? (
                            <Check className="w-3.5 h-3.5 text-primary" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {lang === "pt"
                          ? "Um link curto é criado automaticamente ao salvar o beat."
                          : "A short link is created automatically when you save the beat."}
                      </p>
                    </div>
                  </>
                ) : (
                  <p className="text-[11px] text-muted-foreground">
                    {lang === "pt"
                      ? "Defina um slug para gerar os links de divulgação."
                      : "Set a slug to generate the promo links."}
                  </p>
                )}
              </div>

              <div className="p-4 rounded-xl bg-surface/50 border border-border/80 space-y-3">
                <span className="font-semibold text-foreground block">Foto da capa</span>
                <div className="flex items-center gap-4">
                  <CoverArt
                    title={editingBeat.title || "Beat"}
                    hue={editingBeat.coverHue || 125}
                    coverUrl={editingBeat.coverUrl}
                    size="md"
                    className="w-20 h-20 rounded-lg shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <label className="inline-flex px-3 py-2 rounded-lg bg-primary text-primary-foreground font-bold cursor-pointer items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      Enviar foto
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleCoverFile}
                      />
                    </label>
                    {editingBeat.coverUrl && (
                      <button
                        type="button"
                        onClick={() => setEditingBeat({ ...editingBeat, coverUrl: undefined })}
                        className="ml-2 text-muted-foreground hover:text-destructive underline"
                      >
                        Remover foto
                      </button>
                    )}
                    <p className="text-[11px] text-muted-foreground">
                      Sem foto, uma capa colorida é gerada automaticamente.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-surface/50 border border-border/80 space-y-3">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <Video className="w-4 h-4 text-primary" />
                  {lang === "pt"
                    ? "Link do YouTube (prévia / áudio mascarado)"
                    : "YouTube link (masked audio preview)"}
                </span>
                <input
                  type="text"
                  value={editingBeat.youtubeId || ""}
                  onChange={(e) => setEditingBeat({ ...editingBeat, youtubeId: e.target.value })}
                  placeholder="https://youtu.be/XXXXXXXXXXX"
                  className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-foreground outline-none font-mono"
                />
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {lang === "pt"
                    ? "A prévia toca apenas o áudio deste vídeo, escondido atrás da capa. Nada de player de vídeo."
                    : "The preview plays only this video's audio, hidden behind the cover. No video player."}
                  {editingBeat.youtubeId && !parseYoutubeId(editingBeat.youtubeId) ? (
                    <span className="block text-destructive mt-1">
                      {lang === "pt" ? "Link do YouTube inválido." : "Invalid YouTube link."}
                    </span>
                  ) : null}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-primary/20 space-y-3">
                <span className="font-semibold text-primary block">
                  {lang === "pt"
                    ? "Links de download (liberados só após o pagamento)"
                    : "Download links (released only after payment)"}
                </span>
                {(["mp3", "wav", "stems"] as FileKind[]).map((kind) => (
                  <div key={kind} className="space-y-1">
                    <label className="text-[11px] uppercase font-mono text-muted-foreground">
                      {kind}
                    </label>
                    <input
                      type="url"
                      value={editingBeat.downloads?.[kind] ?? ""}
                      onChange={(e) => setDownloadLink(kind, e.target.value)}
                      placeholder="https://drive.google.com/..."
                      className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-foreground outline-none font-mono"
                    />
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-primary/20 space-y-2">
                <div className="flex items-center gap-2 text-primary font-bold">
                  <Upload className="w-4 h-4" />
                  <span>Separação Segura de Arquivos</span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Prévia pública para audição e masters privados (MP3, WAV, Stems ZIP) liberados
                  após compra.
                </p>
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingBeat.status === "published"}
                    onChange={(e) =>
                      setEditingBeat({
                        ...editingBeat,
                        status: e.target.checked ? "published" : "draft",
                      })
                    }
                    className="w-4 h-4 rounded text-primary"
                  />
                  <span className="font-bold text-foreground">Publicado no catálogo</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingBeat.featured)}
                    onChange={(e) =>
                      setEditingBeat({
                        ...editingBeat,
                        featured: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded text-primary"
                  />
                  <span className="font-bold text-foreground">Destacar na página inicial</span>
                </label>
              </div>

              <div className="pt-4 border-t border-border flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingBeat(null)}
                  className="px-4 py-2 rounded-xl bg-surface border border-border text-foreground hover:bg-muted"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-primary text-primary-foreground font-bold shadow hover:bg-primary/90 disabled:opacity-60"
                >
                  {saving ? "Salvando…" : "Salvar Beat"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Licenses Tab */}
      {activeTab === "licenses" && (
        <div className="space-y-4">
          <h2 className="font-display font-bold text-xl text-foreground">
            {lang === "pt" ? "Tipos de Licenças e Preços" : "License Types & Pricing"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {licensesList.map((lic) => (
              <div
                key={lic.id}
                className="p-5 rounded-2xl bg-surface/40 border border-border/80 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-base text-foreground">
                    {tl(lic.name)}
                  </h3>
                  <span className="font-display font-black text-xl text-primary">
                    {formatUSD(lic.priceCents)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{tl(lic.summary)}</p>
                <div className="text-xs space-y-1 pt-2 border-t border-border/40 text-muted-foreground">
                  <p>• Arquivos: {lic.fileKinds.join(", ").toUpperCase()}</p>
                  <p>• Streams: {tl(lic.streams)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Setup Tab */}
      {activeTab === "setup" && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-surface/40 border border-border/80 space-y-4">
            <h2 className="font-display font-bold text-xl text-foreground flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <span>{lang === "pt" ? "Como vender seus beats" : "How to sell your beats"}</span>
            </h2>

            <p className="text-xs text-muted-foreground leading-relaxed">
              {lang === "pt"
                ? "Os beats ficam salvos no banco de dados da loja e aparecem para todos os visitantes assim que marcados como publicados. A venda e a entrega dos arquivos são feitas pelo Payhip."
                : "Beats are saved in the store database and appear to every visitor as soon as they are marked as published. Payment and file delivery are handled by Payhip."}
            </p>

            <ol className="text-xs text-muted-foreground leading-relaxed list-decimal pl-5 space-y-1.5">
              <li>
                {lang === "pt"
                  ? "No Payhip, crie um produto para o beat e copie o link (https://payhip.com/b/XXXX)."
                  : "In Payhip, create a product for the beat and copy its link (https://payhip.com/b/XXXX)."}
              </li>
              <li>
                {lang === "pt"
                  ? 'Aqui em Beats, edite o beat e cole o link no campo "Link do Payhip (compra)".'
                  : 'Here in Beats, edit the beat and paste the link into the "Payhip link (purchase)" field.'}
              </li>
              <li>
                {lang === "pt"
                  ? 'Defina o preço exibido e marque o beat como Publicado. O botão "Comprar via Payhip" aparece na loja.'
                  : 'Set the displayed price and mark the beat as Published. The "Buy on Payhip" button appears in the store.'}
              </li>
            </ol>

            <p className="text-[11px] text-muted-foreground/80 leading-relaxed">
              {lang === "pt"
                ? "A prévia de áudio pode usar um link do YouTube. Os links de download continuam privados e servem apenas como referência interna."
                : "The audio preview can use a YouTube link. Download links stay private and are kept as an internal reference only."}
            </p>

            <div className="p-4 rounded-xl bg-black/40 border border-primary/20 space-y-2">
              <div className="flex items-center gap-2 text-primary font-bold text-xs">
                <Link2 className="w-4 h-4" />
                <span>{lang === "pt" ? "Divulgação" : "Promotion"}</span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {lang === "pt"
                  ? "Cada beat ganha uma página exclusiva (/p/slug) e um link curto (/s/codigo) criado automaticamente. Use o botão de link na lista de beats para copiar, ou abra a página do produto logado como admin para gerenciar o link curto."
                  : "Every beat gets an exclusive page (/p/slug) and a short link (/s/code) created automatically. Use the link button in the beats list to copy one, or open the product page while logged in as admin to manage the short link."}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
