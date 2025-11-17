import { useEffect, useMemo } from "react";
import FileUpload from "./FileUpload";

type Props = {
  thumbnail: File | null;
  setThumbnail: (file: File | null) => void;
  readOnly?: boolean;
};

export default function ModuleThumb({ thumbnail, setThumbnail }: Props) {
  // gera preview seguro e limpa URL quando trocar/remover
  const previewUrl = useMemo(() => {
    if (!thumbnail) return null;
    return URL.createObjectURL(thumbnail);
  }, [thumbnail]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  return (
    <div className="thumb">
      <label className="thumb-title">THUMBNAIL:</label>

      <div className="thumb-upload">
        {/* Botão de upload (seu componente) */}
        <FileUpload
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setThumbnail(f);
          }}
        />

        {/* Área de preview estilizada em 4:3, centralizada e sem extrapolar */}
        <div className="thumb-stage" aria-label="Pré-visualização da thumbnail">
          {previewUrl ? (
            <>
              <img src={previewUrl} alt="Preview da thumbnail" className="thumb-stage-img" />
              <div className="thumb-actions">
                <button
                  type="button"
                  className="thumb-btn thumb-btn--ghost"
                  onClick={() => setThumbnail(null)}
                  title="Remover imagem"
                >
                  Remover
                </button>
              </div>
            </>
          ) : (
            <div className="thumb-empty">
              <div className="thumb-empty-icon">⬆️</div>
              <div className="thumb-empty-text">Envie uma imagem<br />proporção 4:3</div>
            </div>
          )}
        </div>

        {/* Dica opcional */}
        <small className="thumb-hint">
          Dica: use imagens em <b>4:3</b> (ex.: 1200×900). O preview simula o tamanho do card e recorta com “cover”.
        </small>
      </div>
    </div>
  );
}
