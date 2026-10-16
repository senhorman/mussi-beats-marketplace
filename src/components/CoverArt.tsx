import React from "react";

interface CoverArtProps {
  title: string;
  hue?: number | undefined;
  coverUrl?: string | undefined;
  size?: "sm" | "md" | "lg" | "xl" | undefined;
  className?: string | undefined;
}

export function CoverArt({
  title,
  hue = 125,
  coverUrl,
  size = "md",
  className = "",
}: CoverArtProps) {
  const sizeClasses = {
    sm: "w-10 h-10 rounded-md text-xs",
    md: "w-14 h-14 rounded-lg text-sm",
    lg: "w-24 h-24 rounded-xl text-base",
    xl: "w-full aspect-square rounded-2xl text-xl",
  }[size];

  if (coverUrl) {
    return (
      <img
        src={coverUrl}
        alt={title}
        className={`object-cover border border-border shadow-md ${sizeClasses} ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center font-display font-black tracking-wider text-white select-none border border-white/10 shadow-lg ${sizeClasses} ${className}`}
      style={{
        background: `radial-gradient(circle at 75% 25%, hsl(${hue}, 80%, 35%) 0%, hsl(${hue}, 60%, 15%) 40%, hsl(${hue + 40}, 30%, 8%) 100%)`,
      }}
    >
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/30 via-transparent to-black/80" />
      <div className="absolute inset-0 opacity-15 border border-white/20 rounded-full scale-125" />
      <div className="absolute inset-0 opacity-10 border border-white/20 rounded-full scale-75" />
      
      <span className="relative z-10 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] opacity-90 uppercase">
        {title ? title.slice(0, 2) : "M"}
      </span>

      <span className="absolute bottom-1 right-1.5 text-[8px] font-mono tracking-widest text-white/50 uppercase">
        M
      </span>
    </div>
  );
}
