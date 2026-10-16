import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, KeyRound, Loader2, ArrowLeft } from "lucide-react";
import { adminLogin } from "../../lib/auth.functions";
import { useI18n } from "../../lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/login")({
  head: () => ({
    meta: [
      { title: "Admin login — Mussy" },
      { name: "description", content: "Private producer area for the Mussy beat store." },
      { property: "og:title", content: "Admin login — Mussy" },
      { property: "og:description", content: "Private producer area for the Mussy beat store." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const { lang } = useI18n();
  const pt = lang === "pt";
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await adminLogin({ data: { email: email.trim(), password } });
      toast.success(pt ? "Bem-vindo ao painel!" : "Welcome back!");
      navigate({ to: "/admin" });
    } catch {
      toast.error(pt ? "E-mail ou senha inválidos." : "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "w-full px-4 py-2.5 rounded-xl bg-surface border border-border/80 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none";

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-surface/50 border border-border/80 space-y-6 shadow-2xl">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{pt ? "Voltar à loja" : "Back to store"}</span>
        </Link>
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto text-primary">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display font-black text-2xl text-foreground">
            {pt ? "Painel do Produtor" : "Producer Admin"}
          </h1>
          <p className="text-xs text-muted-foreground">
            {pt ? "Área restrita ao proprietário da loja." : "Private area for the store owner."}
          </p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              {pt ? "Senha" : "Password"}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-display font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <KeyRound className="w-4 h-4" />
            )}
            <span>{pt ? "Entrar" : "Sign in"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
