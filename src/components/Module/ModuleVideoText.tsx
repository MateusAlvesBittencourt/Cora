"use client";

import { useEffect, useMemo, useState } from "react";

type ImageVariant = "left-image" | "right-image";

type Props = {
  text: string;
  setText?: (v: string) => void;
  url: string;
  setUrl?: (v: string) => void;
  variant?: ImageVariant;
  setVariant?: (v: ImageVariant) => void;
  readOnly?: boolean;
  showLayoutToggle?: boolean;
};

function ytId(u: string): string | null {
  try {
    const url = new URL(u.trim());
    if (url.hostname.includes("youtu.be")) return url.pathname.slice(1) || null;
    if (url.hostname.includes("youtube.com")) {
      if (url.pathname === "/watch") return url.searchParams.get("v");
      if (url.pathname.startsWith("/embed/")) return url.pathname.split("/")[2] || null;
      if (url.pathname.startsWith("/shorts/")) return url.pathname.split("/")[2] || null;
    }
    return null;
  } catch {
    return null;
  }
}

export default function ModuleVideoText({
  text,
  setText,
  url,
  setUrl,
  variant = "left-image",
  setVariant,
  readOnly = false,
  showLayoutToggle = true,
}: Props) {
  const [urlInput, setUrlInput] = useState(url ?? "");
  useEffect(() => setUrlInput(url ?? ""), [url]);

  const previewSrc = useMemo(() => {
    const id = ytId(urlInput);
    return id ? `https://www.youtube.com/embed/${id}` : "";
  }, [urlInput]);

  const isValid = previewSrc !== "";
  const commitUrl = () => setUrl?.(urlInput.trim());

  const isLeft = variant === "left-image";

  // Readonly
  if (readOnly || !setText) {
    return (
      <section className="mit-card">
        <div className={`mit-grid ${isLeft ? "mit-grid--left" : "mit-grid--right"}`}>
          <div className="mit-media-col">
            {isValid ? (
              <iframe
                className="mit-frame"
                src={previewSrc}
                title="YouTube video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <div className="mit-frame mit-frame--placeholder" />
            )}
          </div>
          <div className="mit-text-col">
            <p className="mit-text-display">{text || "Sem conteúdo disponível."}</p>
          </div>
        </div>
      </section>
    );
  }

  // Editable
  return (
    <section className="mit-card">
      <div className={`mit-grid ${isLeft ? "mit-grid--left" : "mit-grid--right"}`}>
        <div className="mit-media-col">
          <label className="mit-label" htmlFor="yt-url">URL do YouTube</label>
          <input
            id="yt-url"
            type="url"
            inputMode="url"
            placeholder="https://youtu.be/… ou https://www.youtube.com/watch?v=…"
            className={`mit-input ${urlInput && !isValid ? "mit-input--error" : ""}`}
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onBlur={commitUrl}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitUrl();
              }
            }}
            aria-invalid={!!urlInput && !isValid}
            aria-describedby="yt-hint"
          />
          <div id="yt-hint" className="mit-hint">
            Aceita watch, youtu.be, shorts e embed.
          </div>

          <div className="mit-frame-wrap">
            {isValid ? (
              <iframe
                className="mit-frame"
                src={previewSrc}
                title="YouTube video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <div className="mit-frame mit-frame--placeholder" />
            )}
          </div>
        </div>

        <div className="mit-text-col">
          <label className="mit-label" htmlFor="yt-text">Texto</label>
          <textarea
            id="yt-text"
            placeholder="Adicione seu texto…"
            className="mit-textarea"
            value={text}
            onChange={(e) => setText?.(e.target.value)}
          />
        </div>
      </div>

      <footer className="mit-footer">
        <span className="mit-layout-label">
          Layout: Vídeo à {isLeft ? "esquerda" : "direita"}
        </span>
        {showLayoutToggle && setVariant && (
          <label className="mit-switch">
            <input
              type="checkbox"
              checked={!isLeft}
              onChange={(e) => setVariant(e.target.checked ? "right-image" : "left-image")}
            />
            <span className="mit-slider" />
          </label>
        )}
      </footer>
    </section>
  );
}
