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
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useCatalog, savePublishedCatalog } from "../../lib/catalog";
import { useI18n } from "../../lib/i18n";
import { formatUSD } from "../../lib/money";
import { CoverArt } from "../../components/CoverArt";
import type { Beat, FileKind, License } from "../../lib/types";
import { parseYoutubeId } from "../../lib/youtube";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  const { data: catalog } = useCatalog();
  const { t, tl, lang } = useI18n();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<"summary" | "beats" | "licenses" | "orders" | "setup">("summary");
  const [beatsList, setBeatsList] = useState<Beat[]>([]);
  const [licensesList, setLicensesList] = useState<License[]>([]);
  const [ordersList, setOrdersList] = useState<any[]>([]);
  const [editingBeat, setEditingBeat] = useState<Partial<Beat> | null>(null);
  const queryClient = useQueryClient();

  const handlePublish = () => {
    savePublishedCatalog({ beats: beatsList, licenses: licensesList });
    queryClient.invalidateQueries({ queryKey: ["catalog"] });
    toast.success(
      lang === "pt"
        ? "Catálogo publicado nesta loja (neste navegador)."
        : "Catalog published to this store (this browser).",
    );
  };

  const handleExportJson = () => {
    const data = JSON.stringify({ beats: beatsList, licenses: licensesList }, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mussi-catalog.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success(lang === "pt" ? "Catálogo exportado." : "Catalog exported.");
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as { beats?: Beat[]; licenses?: License[] };
        if (Array.isArray(parsed.beats)) setBeatsList(parsed.beats);
        if (Array.isArray(parsed.licenses)) setLicensesList(parsed.licenses);
        toast.success(lang === "pt" ? "Catálogo importado." : "Catalog imported.");
      } catch {
        toast.error(lang === "pt" ? "JSON inválido." : "Invalid JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const setDownloadLink = (kind: FileKind, value: string) => {
    setEditingBeat((prev) => (prev ? { ...prev, downloads: { ...(prev.downloads ?? {}), [kind]: value } } : prev));
  };

  useEffect(() => {
    const auth = localStorage.getItem("mussi_admin_auth");
    if (!auth) {
      navigate({ to: "/admin/login" });
      return;
    }

    if (catalog) {
      setBeatsList(catalog.beats);
      setLicensesList(catalog.licenses);
    }

    try {
      const stored = JSON.parse(localStorage.getItem("mussi_orders") ?? "{}");
      const list = Object.values(stored);
      if (list.length > 0) {
        setOrdersList(list);
      } else {
        setOrdersList([
          {
            id: "ord_demo_9821",
            buyerName: "Marcus Miller",
            buyerEmail: "marcus@beatbuyer.com",
            createdAt: new Date().toISOString(),
            status: "paid",
            totalCents: 4900,
            items: [
              { beatTitle: "Late Night Mercury", licenseName: "WAV Lease", priceCents: 4900 },
            ],
          },
        ]);
      }
    } catch {
      //
    }
  }, [catalog, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("mussi_admin_auth");
    toast.info(lang === "pt" ? "Sessão encerrada." : "Logged out.");
    navigate({ to: "/admin/login" });
  };

  const publishedCount = beatsList.filter((b) => b.status === "published").length;
  const draftsCount = beatsList.filter((b) => b.status === "draft").length;
  const totalPaidRevenue = ordersList
    .filter((o) => o.status === "paid")
    .reduce((sum, o) => sum + (o.totalCents || 0), 0);

  const handleTogglePublish = (beatId: string) => {
    setBeatsList((prev) =>
      prev.map((b) => {
        if (b.id === beatId) {
          const nextStatus = b.status === "published" ? "draft" : "published";
          toast.success(`Beat ${nextStatus === "published" ? "publicado" : "despublicado"}!`);
          return { ...b, status: nextStatus };
        }
        return b;
      })
    );
  };

  const handleToggleFeatured = (beatId: string) => {
    setBeatsList((prev) =>
      prev.map((b) => {
        if (b.id === beatId) {
          toast.success(b.featured ? "Destaque removido" : "Beat adicionado aos destaques!");
          return { ...b, featured: !b.featured };
        }
        return b;
      })
    );
  };

  const handleDuplicateBeat = (beat: Beat) => {
    const copy: Beat = {
      ...beat,
      id: `beat_${Date.now()}`,
      slug: `${beat.slug}-copy`,
      title: `${beat.title} (Copy)`,
      status: "draft",
      featured: false,
    };
    setBeatsList((prev) => [copy, ...prev]);
    toast.success("Beat duplicado como rascunho!");
  };

  const handleDeleteBeat = (beatId: string) => {
    if (window.confirm("Tem certeza que deseja excluir este beat?")) {
      setBeatsList((prev) => prev.filter((b) => b.id !== beatId));
      toast.success("Beat removido.");
    }
  };

  const handleSaveBeat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBeat) return;
    if (!editingBeat.title || !editingBeat.slug) {
      toast.error("Informe título e slug.");
      return;
    }

    if (editingBeat.id) {
      setBeatsList((prev) =>
        prev.map((b) => (b.id === editingBeat.id ? ({ ...b, ...editingBeat } as Beat) : b))
      );
      toast.success("Beat atualizado com sucesso!");
    } else {
      const newBeat: Beat = {
        id: `beat_${Date.now()}`,
        title: editingBeat.title,
        slug: editingBeat.slug.toLowerCase().replace(/\s+/g, "-"),
        description: editingBeat.description || { en: "Original instrumental by Mussy.", pt: "Beat autoral por Mussy." },
        genre: editingBeat.genre || "Trap",
        vibe: editingBeat.vibe || "Dark",
        tags: editingBeat.tags || ["trap", "hard"],
        bpm: editingBeat.bpm || 140,
        musicalKey: editingBeat.musicalKey || "C min",
        durationSec: editingBeat.durationSec || 180,
        releasedAt: new Date().toISOString(),
        featured: Boolean(editingBeat.featured),
        status: editingBeat.status || "published",
        coverHue: editingBeat.coverHue || 125,
        popularity: 50,
        ...(editingBeat.previewUrl ? { previewUrl: editingBeat.previewUrl } : {}),
        ...(editingBeat.youtubeId ? { youtubeId: editingBeat.youtubeId } : {}),
        ...(editingBeat.downloads ? { downloads: editingBeat.downloads } : {}),
      };
      setBeatsList((prev) => [newBeat, ...prev]);
      toast.success("Novo beat cadastrado com sucesso!");
    }
    setEditingBeat(null);
  };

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
              {lang === "pt" ? "Gerenciamento completo de beats, licenças e vendas" : "Complete management of beats, licenses and sales"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handlePublish}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-primary text-primary-foreground flex items-center gap-1.5 transition-colors hover:bg-primary/90"
            title={lang === "pt" ? "Publicar catálogo na loja" : "Publish catalog to store"}
          >
            <Save className="w-3.5 h-3.5" />
            <span>{lang === "pt" ? "Publicar" : "Publish"}</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-surface hover:bg-muted text-foreground border border-border flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
          <label className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-surface hover:bg-muted text-foreground border border-border flex items-center gap-1.5 transition-colors cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{lang === "pt" ? "Importar" : "Import"}</span>
            <input type="file" accept="application/json" className="hidden" onChange={handleImportJson} />
          </label>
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
          onClick={() => setActiveTab("orders")}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeTab === "orders"
              ? "bg-primary text-primary-foreground shadow"
              : "text-muted-foreground hover:text-foreground bg-surface/40 hover:bg-surface"
          }`}
        >
          {lang === "pt" ? `Pedidos (${ordersList.length})` : `Orders (${ordersList.length})`}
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
          {lang === "pt" ? "Configurações & Firebase" : "Setup & Firebase"}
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
                {lang === "pt" ? "Pedidos Confirmados" : "Paid Orders"}
              </span>
              <p className="font-display font-black text-3xl text-foreground">{ordersList.length}</p>
            </div>
            <div className="p-5 rounded-2xl bg-surface/50 border border-border/80 space-y-1">
              <span className="text-xs text-muted-foreground font-mono uppercase">
                {lang === "pt" ? "Faturamento Total (USD)" : "Total Revenue (USD)"}
              </span>
              <p className="font-display font-black text-3xl text-primary">{formatUSD(totalPaidRevenue)}</p>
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
            <button
              type="button"
              onClick={() =>
                setEditingBeat({
                  title: "",
                  slug: "",
                  genre: "Trap",
                  vibe: "Dark",
                  bpm: 140,
                  musicalKey: "C min",
                  durationSec: 180,
                  tags: ["trap", "hard"],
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
                      <span className="font-mono">/beat/{beat.slug}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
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
                    {beat.status === "published" ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
                    onClick={() => setEditingBeat(beat)}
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
                {editingBeat.id ? (lang === "pt" ? "Editar Beat" : "Edit Beat") : (lang === "pt" ? "Novo Beat" : "New Beat")}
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
                        slug: prev?.id ? (prev.slug || "") : val.toLowerCase().replace(/\s+/g, "-"),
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
                    onChange={(e) => setEditingBeat({ ...editingBeat, bpm: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-foreground outline-none"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-surface/50 border border-border/80 space-y-3">
                <span className="font-semibold text-foreground block">
                  Arte da Capa (Matiz / Hue)
                </span>
                <div className="flex items-center gap-4">
                  <CoverArt
                    title={editingBeat.title || "Beat"}
                    hue={editingBeat.coverHue || 125}
                    coverUrl={editingBeat.coverUrl}
                    size="md"
                    className="w-14 h-14 rounded-lg shrink-0"
                  />
                  <div className="flex-1 space-y-1">
                    <label className="text-[11px] text-muted-foreground block">
                      Matiz de Cor (Hue): {editingBeat.coverHue || 125}
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={editingBeat.coverHue || 125}
                      onChange={(e) => setEditingBeat({ ...editingBeat, coverHue: Number(e.target.value) })}
                      className="w-full h-1.5 bg-muted rounded appearance-none cursor-pointer accent-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-surface/50 border border-border/80 space-y-3">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <Video className="w-4 h-4 text-primary" />
                  {lang === "pt" ? "Link do YouTube (prévia / áudio mascarado)" : "YouTube link (masked audio preview)"}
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
                    <label className="text-[11px] uppercase font-mono text-muted-foreground">{kind}</label>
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
                  Prévia pública para audição e masters privados (MP3, WAV, Stems ZIP) liberados após compra.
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
                  className="px-5 py-2 rounded-xl bg-primary text-primary-foreground font-bold shadow hover:bg-primary/90"
                >
                  Salvar Beat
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

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <h2 className="font-display font-bold text-xl text-foreground">
            {lang === "pt" ? "Histórico de Pedidos" : "Order History"}
          </h2>
          <div className="space-y-3">
            {ordersList.map((ord) => (
              <div
                key={ord.id}
                className="p-5 rounded-2xl bg-surface/40 border border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-foreground">#{ord.id}</span>
                    <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary font-mono uppercase text-[10px] font-bold">
                      {ord.status}
                    </span>
                  </div>
                  <p className="text-muted-foreground">
                    {ord.buyerName} ({ord.buyerEmail}) • {new Date(ord.createdAt).toLocaleDateString()}
                  </p>
                  <div className="text-foreground/90 font-medium">
                    {ord.items?.map((it: any) => `${it.beatTitle} (${it.licenseName})`).join(", ")}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-display font-black text-xl text-primary">
                    {formatUSD(ord.totalCents)}
                  </span>
                  <span className="block text-[10px] text-muted-foreground font-mono uppercase">
                    USD
                  </span>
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
              <span>Guia de Configuração do Firebase e Produção</span>
            </h2>

            <p className="text-xs text-muted-foreground leading-relaxed">
              O projeto foi desenvolvido 100% sem Supabase e com suporte total ao Firebase (Authentication, Firestore, Cloud Storage e Cloud Functions).
              Para ativar o banco de dados e autenticação reais, configure as variáveis de ambiente abaixo no seu arquivo <code>.env</code> ou painel de hospedagem:
            </p>

            <div className="p-4 rounded-xl bg-black/60 border border-white/5 font-mono text-xs text-primary/90 space-y-1 select-all">
              <p>VITE_FIREBASE_API_KEY=seu_api_key</p>
              <p>VITE_FIREBASE_AUTH_DOMAIN=seu_projeto.firebaseapp.com</p>
              <p>VITE_FIREBASE_PROJECT_ID=seu_projeto_id</p>
              <p>VITE_FIREBASE_STORAGE_BUCKET=seu_projeto.appspot.com</p>
              <p>VITE_FIREBASE_APP_ID=seu_app_id</p>
              <p>VITE_PAYPAL_CLIENT_ID=client_id_publico</p>
              <p>PAYPAL_CLIENT_ID=client_id</p>
              <p>PAYPAL_CLIENT_SECRET=client_secret</p>
              <p>PAYPAL_ENV=sandbox</p>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              {lang === "pt"
                ? "O PayPal usa as variáveis acima: VITE_PAYPAL_CLIENT_ID (público, renderiza o botão) e PAYPAL_CLIENT_ID/SECRET/ENV (servidor, criam e capturam o pedido). Use PAYPAL_ENV=sandbox para testes e =live para produção. Os links de download de cada beat são informados no cadastro do beat e só aparecem após o pagamento."
                : "PayPal uses the variables above: VITE_PAYPAL_CLIENT_ID (public, renders the button) and PAYPAL_CLIENT_ID/SECRET/ENV (server, create and capture the order). Use PAYPAL_ENV=sandbox for testing and =live for production. Each beat's download links are set in the beat form and only appear after payment."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
