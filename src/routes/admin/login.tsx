import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, KeyRound, Loader2, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { isCurrentUserAdmin } from "../../lib/beats-db";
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
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const resendConfirmation = async () => {
    if (!email.trim()) {
      toast.error(pt ? "Informe seu e-mail primeiro." : "Enter your email first.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
        options: { emailRedirectTo: `${window.location.origin}/admin` },
      });
      if (error) throw error;
      toast.success(
        pt
          ? "E-mail de confirmação reenviado. Verifique sua caixa de entrada."
          : "Confirmation email resent. Check your inbox.",
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : pt ? "Não foi possível reenviar." : "Couldn't resend.",
      );
    } finally {
      setLoading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin` },
        });
        if (error) throw error;
        if (!data.session) {
          toast.success(
            pt
              ? "Conta criada! Confirme pelo link enviado ao seu e-mail e depois entre."
              : "Account created! Confirm via the link sent to your email, then sign in.",
          );
          setMode("login");
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      }
      if (!(await isCurrentUserAdmin())) {
        await supabase.auth.signOut();
        toast.error(
          pt ? "Esta conta não tem acesso de administrador." : "This account has no admin access.",
        );
        return;
      }
      toast.success(pt ? "Bem-vindo ao painel!" : "Welcome back!");
      navigate({ to: "/admin" });
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pt
            ? "Falha na autenticação."
            : "Authentication failed.",
      );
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
            {mode === "signup"
              ? pt
                ? "Primeiro acesso"
                : "First access"
              : pt
                ? "Painel do Produtor"
                : "Producer Admin"}
          </h1>
          <p className="text-xs text-muted-foreground">
            {mode === "signup"
              ? pt
                ? "Crie a senha do administrador usando o e-mail do dono da loja."
                : "Create the admin password using the store owner's email."
              : pt
                ? "Área restrita ao proprietário da loja."
                : "Private area for the store owner."}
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
              minLength={8}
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
            <span>
              {mode === "signup"
                ? pt
                  ? "Criar senha"
                  : "Create password"
                : pt
                  ? "Entrar"
                  : "Sign in"}
            </span>
          </button>
        </form>
        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "signup" : "login")}
          className="w-full text-xs text-muted-foreground hover:text-primary underline"
        >
          {mode === "login"
            ? pt
              ? "Primeiro acesso? Criar senha do admin"
              : "First time? Create admin password"
            : pt
              ? "Já tenho senha — entrar"
              : "I already have a password — sign in"}
        </button>
        <button
          type="button"
          onClick={resendConfirmation}
          disabled={loading}
          className="w-full text-[11px] text-muted-foreground/80 hover:text-primary underline disabled:opacity-50"
        >
          {pt
            ? "Não recebeu o e-mail de confirmação? Reenviar"
            : "Didn't get the confirmation email? Resend"}
        </button>
      </div>
    </div>
  );
}
