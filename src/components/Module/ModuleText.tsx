// src/components/Module/ModuleText.tsx
import { useEffect, useRef } from "react";

type Props = {
  text: string;
  setText?: (v: string) => void; // opcional
  readOnly?: boolean;            // visualização
};

export default function ModuleText({ text, setText, readOnly = false }: Props) {
  const taRef = useRef<HTMLTextAreaElement | null>(null);

  // autosize sempre que o texto mudar
  useEffect(() => {
    if (!taRef.current) return;
    const el = taRef.current;
    el.style.height = "auto";
    el.style.height = el.scrollHeight + "px";
  }, [text]);

  if (readOnly || !setText) {
    return (
      <div className="textarea-container">
        <p className="text-display">{text || "Sem conteúdo disponível."}</p>
      </div>
    );
  }

  return (
    <div className="textarea-container">
      <textarea
        ref={taRef}
        placeholder="Digite aqui o texto inicial"
        className="textarea"
        value={text}
        rows={1}
        onChange={(e) => setText(e.target.value)}
      />
    </div>
  );
}
