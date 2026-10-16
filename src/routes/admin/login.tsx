import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, Disc3, ShieldAlert, KeyRound, Loader2, ArrowLeft } from "lucide-react";
import { firebaseConfigured, fb } from "../../lib/firebase";
import { useI18n } from "../../lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/login")({
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const { lang } = useI18n();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (firebaseConfigured) {
        const { auth, authMod } = await fb();
        await authMod.signInWithEmailAndPassword(auth, email.trim(), password);
        localStorage.setItem("mussi_admin_auth", "true");
        toast.success(lang === "pt" ? "Login realizado com sucesso!" : "Authenticated successfully!");
        navigate({ to: "/admin" });
      } else {
        // Local developer admin login mode when Firebase credentials are not yet configured in env
        if (password.length >= 6) {
          localStorage.setItem("mussi_admin_auth", "true");
          toast.success(
            lang === "pt"
              ? "Acesso concedido (Modo Desenvolvedor / Sandbox)"
              : "Access granted (Developer / Sandbox Mode)"
          );
          navigate({ to: "/admin" });
        } else {
          toast.error(
            lang === "pt"
              ? "A senha de demonstração deve ter no mínimo 6 caracteres."
              : "Demo password must be at least 6 characters."
          );
        }
      }
    } catch (err: any) {
      toast.error(err.message || (lang === "pt" ? "Falha na autenticação." : "Authentication failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-surface/50 border border-border/80 space-y-6 shadow-2xl relative">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{lang === "pt" ? "Voltar à loja pública" : "Back to public store"}</span>
        </Link>

        {/* Wordmark and title */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto text-primary">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display font-black text-2xl text-foreground">
            {lang === "pt" ? "Painel do Produtor" : "Producer Admin"}
          </h1>
          <p className="text-xs text-muted-foreground">
            {lang === "pt"
              ? "Área restrita e segura exclusiva para o proprietário da loja."
              : "Strictly private area for the store owner. Public registration is disabled."}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              {lang === "pt" ? "E-mail do Administrador" : "Admin Email"}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="producer@mussibeats.com"
              className="w-full px-4 py-2.5 rounded-xl bg-surface border border-border/80 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              {lang === "pt" ? "Senha" : "Password"}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-surface border border-border/80 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-display font-bold text-sm hover:scale-102 active:scale-98 transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <KeyRound className="w-4 h-4" />
            )}
            <span>{lang === "pt" ? "Entrar no Painel" : "Log In to Admin"}</span>
          </button>
        </form>

        {/* Security / Firebase Notice */}
        <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-1 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5 font-bold text-foreground">
            <ShieldAlert className="w-4 h-4 text-primary" />
            <span>
              {firebaseConfigured
                ? "Firebase Auth Ativo"
                : lang === "pt"
                ? "Modo de Desenvolvimento Local"
                : "Local Developer Mode"}
            </span>
          </div>
          <p className="text-[11px] leading-relaxed">
            {firebaseConfigured
              ? "Autenticado via Firebase Authentication com regras de segurança no Firestore."
              : lang === "pt"
              ? "O Firebase ainda não foi configurado no arquivo .env. Você pode digitar qualquer e-mail e senha (mínimo 6 dígitos) para gerenciar os beats e testar o painel."
              : "Firebase is not yet configured in your .env file. Enter any email and password (min 6 chars) to access and test the management dashboard."}
          </p>
        </div>
      </div>
    </div>
  );
}
