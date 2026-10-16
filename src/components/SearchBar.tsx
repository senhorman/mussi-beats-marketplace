import { Search, X } from "lucide-react";
import { useI18n } from "../lib/i18n";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  className?: string;
}

export function SearchBar({ value, onChange, onSubmit, className = "" }: SearchBarProps) {
  const { t } = useI18n();

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      className={`relative w-full ${className}`}
    >
      <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t("search.placeholder")}
        aria-label={t("search.label")}
        className="w-full h-12 pl-11 pr-11 rounded-xl bg-white text-neutral-900 placeholder:text-neutral-400 text-sm outline-none ring-1 ring-black/5 focus:ring-2 focus:ring-primary/70 shadow-lg shadow-black/30 transition-shadow"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={t("f.clear")}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 p-1 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </form>
  );
}
