"use client";

import React, { useState } from "react";
import type { LearningVisual as LearningVisualType } from "@/types";

interface LearningVisualProps {
  visual: LearningVisualType;
  className?: string;
}

const ASPECT_CLASSES: Record<string, string> = {
  square: "aspect-[1/1]",
  portrait: "aspect-[3/4]",
  landscape: "aspect-[16/9]",
};

export const LearningVisual: React.FC<LearningVisualProps> = ({ visual, className }) => {
  const [error, setError] = useState(false);

  const handleError = () => setError(true);

  const aspectClass = ASPECT_CLASSES[visual.aspect ?? "landscape"];

  return (
    <div className={`relative rounded-2xl overflow-hidden border border-[var(--lean-border)] bg-[var(--lean-surface)]/40 ${className ?? ""}`}>
      {error ? (
        <div className={`flex flex-col items-center justify-center ${aspectClass} p-4`}>
          <div className="w-12 h-12 rounded-xl bg-[var(--lean-border)] flex items-center justify-center mb-2 text-[var(--lean-text-muted)]">
            🖼️
          </div>
          <p className="text-[11px] font-mono text-[var(--lean-text-muted)] text-center px-2">
            Gambar tidak dapat dimuat
          </p>
        </div>
      ) : (
        <>
          <img
            src={visual.src}
            alt={visual.alt}
            className={`w-full h-full object-cover ${aspectClass} transition-opacity duration-300`}
            onError={handleError}
            loading="lazy"
            decoding="async"
          />
          {visual.caption && (
            <div className="absolute bottom-0 left-0 right-0 px-3 py-2 bg-gradient-to-t from-[var(--lean-surface)]/90 to-transparent">
              <p className="text-[11px] font-mono text-[var(--lean-text-muted)]">{visual.caption}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};
