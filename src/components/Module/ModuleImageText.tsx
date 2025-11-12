"use client";

import { useEffect, useMemo } from "react";

type ImageVariant = "left-image" | "right-image";

type Props = {
  text: string;
  setText?: (v: string) => void;
  /** accepts File (create) or URL string (edit) */
  image: File | string | null;
  /** file input still returns File; keep API */
  setImage?: (file: File | null) => void;
  variant?: ImageVariant;
  setVariant?: (v: ImageVariant) => void;
  readOnly?: boolean;
  showLayoutToggle?: boolean;
};

export default function ModuleImageText({
  text,
  setText,
  image,
  setImage,
  variant = "left-image",
  setVariant,
  readOnly = false,
  showLayoutToggle = true,
}: Props) {
  const previewUrl = useMemo(() => {
    if (!image) return "";
    if (typeof image === "string") return image; // backend URL
    return URL.createObjectURL(image); // File
  }, [image]);

  useEffect(() => {
    if (image && typeof image !== "string" && previewUrl) {
      return () => URL.revokeObjectURL(previewUrl);
    }
  }, [image, previewUrl]);

  const isLeft = variant === "left-image";
  const dirStyle: React.CSSProperties = {
    flexDirection: isLeft ? "row" : "row-reverse",
  };

  if (readOnly || !setText) {
    return (
      <div className="mit-container">
        <div className="mit-row" style={dirStyle}>
          <div className="mit-media">
            {image ? (
              <img
                className="mit-preview"
                src={previewUrl || "/placeholder.svg"}
                alt="conteúdo"
              />
            ) : (
              <div className="mit-upload-placeholder" />
            )}
          </div>
          <p className="mit-textarea mit-text-display">
            {text || "Sem conteúdo disponível."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mit-container">
      <div className="mit-row" style={dirStyle}>
        <div className="mit-media">
          {setImage && (
            <input
              type="file"
              accept="image/*"
              className="mit-file"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                setImage(f);
              }}
            />
          )}

          {image ? (
            <img
              className="mit-preview"
              src={previewUrl || "/placeholder.svg"}
              alt="pré-visualização"
            />
          ) : (
            <div className="mit-upload-placeholder" />
          )}

          <div className="mit-upload-overlay">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="mit-upload-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5-5m0 0l5 5m-5-5v12"
              />
            </svg>
          </div>
        </div>

        <textarea
          placeholder="Adicione seu texto aqui..."
          className="mit-textarea"
          value={text}
          onChange={(e) => setText?.(e.target.value)}
        />
      </div>

      <div className="mit-footer">
        <span className="mit-layout-label">
          Layout: Imagem à {isLeft ? "esquerda" : "direita"}
        </span>
        {showLayoutToggle && setVariant && (
          <label className="mit-switch">
            <input
              type="checkbox"
              checked={!isLeft}
              onChange={(e) =>
                setVariant(e.target.checked ? "right-image" : "left-image")
              }
            />
            <span className="mit-slider" />
          </label>
        )}
      </div>
    </div>
  );
}