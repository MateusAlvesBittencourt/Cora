import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import moduleService from "../services/moduleService";

import "../styles/Module.css";

import FatCircleIcon from "../icons/FatCircleIcon";
import CircleIcon from "../icons/CircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import ArrowIcon from "../icons/ArrowIcon";
import CircleHeartIcon from "../icons/CircleHeartIcon";
import ModuleText from "../components/Module/ModuleText";

/** Tipos auxiliares para tolerar diferentes formatos vindos da API */
type MaybeString = string | null | undefined;
interface ViewContent {
  content_id: string;
  text: string;
  image?: MaybeString;
  template?: MaybeString; // p.ex.: "TEXT", "IMAGE_TEXT_LEFT", "IMAGE_TEXT_RIGHT"
  video_link?: MaybeString;
  variant?: "left-image" | "right-image";
}

interface ViewModuleData {
  module_id?: string;
  title: string;
  synopsis?: MaybeString;
  thumbnail?: MaybeString;
  age_group?: string[] | MaybeString;
  contents: ViewContent[];
}

/** Heurística para inferir a variante de imagem+texto */
function inferVariant(c: ViewContent): "left-image" | "right-image" {
  if (c.variant === "left-image" || c.variant === "right-image") return c.variant;
  const tpl = (c.template || "").toLowerCase();
  if (tpl.includes("right")) return "right-image";
  if (tpl.includes("left")) return "left-image";
  return "left-image";
}

/** Testa se o conteúdo é imagem+texto */
function isImageText(c: ViewContent): boolean {
  const hasImage = typeof c.image === "string" && c.image.trim().length > 0;
  const tpl = (c.template || "").toUpperCase();
  return hasImage || tpl.includes("IMAGE_TEXT");
}

export default function ViewModule() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [data, setData] = useState<ViewModuleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [authError, setAuthError] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function run() {
      if (!id) {
        setErrMsg("ID do módulo não fornecido.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setErrMsg(null);
      setAuthError(false);

      try {
        const res = await moduleService.getModuleById(id);
        console.log('res', res)
        if (!mounted) return;

        // Normalização leve para manter compatibilidade
        const normalized: ViewModuleData = {
          module_id: (res as any).module_id,
          title: res.title,
          synopsis: (res as any).synopsis,
          thumbnail: (res as any).thumbnail,
          age_group: (res as any).age_group,
          contents: (res.contents || []).map((c: any) => ({
            content_id: String(c.content_id ?? crypto.randomUUID()),
            text: String(c.text ?? ""),
            image: c.image,
            template: c.template,
            video_link: c.video_link,
            variant: c.variant,
          })),
        };

        setData(normalized);
      } catch (e: any) {
        // Detecta falta de autenticação (o service lança quando não há token)
        const message = String(e?.message || "");
        console.log('msg', message)
        if (message.toLowerCase().includes("authentication")) {
          setAuthError(true);
          setErrMsg("Você precisa estar autenticado para ver este módulo.");
        } else {
          setErrMsg("Não foi possível carregar o módulo. Exibindo exemplo.");
          // Fallback simples apenas para não quebrar a UI
          const fallback: ViewModuleData = {
            title: "Módulo Exemplo",
            synopsis: "Sinopse de exemplo para visualização.",
            thumbnail: "",
            age_group: ["4 a 6 anos"],
            contents: [
              {
                content_id: "1",
                text: "Conteúdo 1 - Este é o primeiro conteúdo do módulo exemplo.",
              },
              {
                content_id: "2",
                text: "Conteúdo 2 - Este é o segundo conteúdo do módulo exemplo.",
              },
              {
                content_id: "3",
                text: "Imagem + texto de exemplo.",
                image: "https://picsum.photos/seed/example/600/400",
                template: "IMAGE_TEXT_LEFT",
              },
            ],
          };
          setData(fallback);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    run();
    return () => {
      mounted = false;
    };
  }, [id]);

  const ageBadges = useMemo(() => {
    if (!data?.age_group) return [];
    if (Array.isArray(data.age_group)) return data.age_group;
    // pode vir string "a,b,c"
    return String(data.age_group)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [data?.age_group]);

  const handleBack = () => {
    // se vier de outra página interna:
    if (window.history.length > 1) navigate(-1);
    else navigate("/contents");
  };

  if (loading) {
    return (
      <div className="container">
        <div className="top-bar">
          <button className="voltar-button" onClick={handleBack}>
            <ArrowIcon className="voltar-icon" color="#FFFFFF" circleColor="transparent" /> Voltar
          </button>
        </div>
        <div className="content-section">
          <div className="loading-container">
            <p>Carregando módulo...</p>
          </div>
        </div>
      </div>
    );
  }

  if (authError && !data) {
    return (
      <div className="container">
        <div className="top-bar">
          <button className="voltar-button" onClick={handleBack}>
            <ArrowIcon className="voltar-icon" color="#FFFFFF" circleColor="transparent" /> Voltar
          </button>
        </div>
        <div className="content-section">
          <div className="error-container">
            <p>{errMsg}</p>
            <button onClick={() => navigate("/login")}>Ir para Login</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Top bar */}
      <div className="top-bar">
        <button className="voltar-button" onClick={handleBack}>
          <ArrowIcon className="voltar-icon" color="#FFFFFF" circleColor="transparent" /> Voltar
        </button>
      </div>

      {/* Background shapes */}
      <div className="background-elements">
        <FatCircleIcon className="bg-circle top-left" color="#7ABBD7" width={400} height={400} />
        <CircleIcon className="bg-circle top-right" color="#FDC647" width={300} height={300} />
        <RedHeartIcon className="bg-heart bottom-left" color="#DF3841" width={350} height={350} />
        <CircleGreenHeartIcon className="bg-circle bottom-right" color="#61BC55" width={350} height={350} />
      </div>

      <div className="content-section">
        {errMsg && <div className="error-message" style={{ marginBottom: 16 }}>{errMsg}</div>}

        {data ? (
          <>
            {/* Header com thumbnail + título + sinopse + badges */}
            <div className="container-title" style={{ marginBottom: 24 }}>
              <div className="heart-icon">
                <CircleHeartIcon
                  width={70}
                  height={70}
                  circleColor="#fff"
                  heartColor="red"
                  rotate={0}
                  direction="right"
                />
              </div>

              {/* Thumbnail opcional */}
              {data.thumbnail && data.thumbnail.trim().length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <img
                    src={data.thumbnail}
                    alt="Capa do módulo"
                    style={{
                      width: "100%",
                      maxHeight: 360,
                      objectFit: "cover",
                      borderRadius: 16,
                      border: "3px solid #e2e8f0",
                    }}
                  />
                </div>
              )}

              <h2 className="title" style={{ marginBottom: 8 }}>{data.title}</h2>

              {/* Sinopse opcional */}
              {data.synopsis && (
                <p className="textarea" style={{ marginTop: 0 }}>{data.synopsis}</p>
              )}

              {/* Badges de faixa etária */}
              {ageBadges.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: 12 }}>
                  {ageBadges.map((ag) => (
                    <span
                      key={ag}
                      style={{
                        background: "#fff",
                        color: "#374151",
                        border: "2px solid #e5e7eb",
                        padding: "6px 10px",
                        borderRadius: 12,
                        fontWeight: 700,
                        fontSize: 13,
                      }}
                    >
                      {ag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Conteúdos */}
            {data.contents.length === 0 && (
              <div className="no-content-message">Nenhum conteúdo disponível para este módulo.</div>
            )}

            {data.contents.map((c, idx) => {
              if (!isImageText(c)) {
                // Texto puro
                return (
                  <div key={c.content_id || `${idx}-t`} style={{ position: "relative", marginBottom: 16 }}>
                    <ModuleText text={c.text} readOnly={true} />
                  </div>
                );
              }

              // Imagem + texto
              const side = inferVariant(c);
              const imageEl = (
                <img
                  src={String(c.image)}
                  alt="Bloco do módulo"
                  style={{
                    width: 240,
                    height: 240,
                    objectFit: "cover",
                    borderRadius: 12,
                    border: "3px solid #e2e8f0",
                    flexShrink: 0,
                  }}
                />
              );

              const textEl = (
                <div style={{ flex: 1, minWidth: 0 }}>
                  <ModuleText text={c.text} readOnly={true} />
                </div>
              );

              return (
                <div
                  key={c.content_id || `${idx}-it`}
                  style={{
                    display: "flex",
                    gap: 16,
                    alignItems: "flex-start",
                    marginBottom: 16,
                    flexWrap: "wrap",
                  }}
                >
                  {side === "left-image" ? (
                    <>
                      {imageEl}
                      {textEl}
                    </>
                  ) : (
                    <>
                      {textEl}
                      {imageEl}
                    </>
                  )}
                </div>
              );
            })}
          </>
        ) : (
          <div className="no-content-message">Nenhum conteúdo disponível para este módulo.</div>
        )}
      </div>
    </div>
  );
}
