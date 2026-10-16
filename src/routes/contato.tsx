import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Send, CheckCircle2 } from "lucide-react";
import { useCatalog } from "../lib/catalog";
import { useI18n } from "../lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/contato")({
  component: ContactPage,
});

function ContactPage() {
  const { data: catalog } = useCatalog();
  const { t, lang } = useI18n();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const contactEmail = catalog?.settings.contactEmail || "contact@mussibeats.com";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      toast.error(lang === "pt" ? "Preencha todos os campos." : "Please fill in all fields.");
      return;
    }
    setSent(true);
    toast.success(lang === "pt" ? "Mensagem enviada com sucesso!" : "Message sent successfully!");
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      <div className="space-y-2 text-center">
        <h1 className="font-display font-black text-3xl sm:text-4xl text-foreground">
          {t("legal.contact")}
        </h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">{t("legal.contactBody")}</p>
      </div>

      <div className="p-6 sm:p-8 rounded-3xl bg-surface/40 border border-border/80 space-y-6">
        {sent ? (
          <div className="py-12 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-primary mx-auto" />
            <h3 className="font-display font-bold text-xl text-foreground">
              {lang === "pt" ? "Mensagem recebida!" : "Message received!"}
            </h3>
            <p className="text-xs text-muted-foreground">
              {lang === "pt"
                ? "Responderemos o mais breve possível no seu e-mail."
                : "We will get back to you as soon as possible via email."}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                {lang === "pt" ? "Seu nome" : "Your name"} *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Marcus Miller"
                className="w-full px-4 py-2.5 rounded-xl bg-surface border border-border/80 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                {lang === "pt" ? "Seu e-mail" : "Your email"} *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="marcus@example.com"
                className="w-full px-4 py-2.5 rounded-xl bg-surface border border-border/80 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                {lang === "pt" ? "Mensagem" : "Message"} *
              </label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  lang === "pt"
                    ? "Dúvida sobre licença, pedido ou produção personalizada..."
                    : "Questions about licensing, an order, or custom beats..."
                }
                className="w-full px-4 py-2.5 rounded-xl bg-surface border border-border/80 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-display font-bold text-sm hover:scale-102 active:scale-98 transition-all shadow-md flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{lang === "pt" ? "Enviar mensagem" : "Send message"}</span>
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-border/60 text-center">
          <p className="text-xs text-muted-foreground flex items-center justify-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-primary" />
            <span>{lang === "pt" ? "Ou escreva diretamente para:" : "Or email directly:"}</span>
            <a href={`mailto:${contactEmail}`} className="text-primary hover:underline font-mono">
              {contactEmail}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
