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
import authService from "../services/authService";
import { Pencil, Trash2 } from "lucide-react";

type MaybeString = string | null | undefined;
type ImageVariant = "left-image" | "right-image" | "default";
type BackendTemplate = "TEXT" | "TEXT_HEADING" | "IMAGE_TEXT" | "VIDEO_TEXT";

interface ViewContent {
  content_id: string;
  block_id: string;
  title?: MaybeString;
  text?: MaybeString;
  image?: MaybeString;      // URL imagem
  template?: BackendTemplate | MaybeString;
  video_link?: MaybeString; // URL vídeo
  variant?: ImageVariant | MaybeString;
  _index?: number;
}

interface ViewModuleData {
  module_id?: string;
  title: string;
  synopsis?: MaybeString;
  thumbnail?: MaybeString; // URL
  age_group?: string[] | MaybeString;
  contents: ViewContent[];
}

function inferVariant(c: ViewContent): "left-image" | "right-image" {
  const v = (c.variant || "").toString();
  if (v === "left-image" || v === "right-image") return v;
  const tpl = (c.template || "").toString().toLowerCase();
  if (tpl.includes("right")) return "right-image";
  if (tpl.includes("left")) return "left-image";
  return "left-image";
}

function isImageText(c: ViewContent): boolean {
  const hasImage = typeof c.image === "string" && c.image.trim().length > 0;
  const tpl = (c.template || "").toString().toUpperCase();
  return hasImage || tpl.includes("IMAGE_TEXT");
}

function isVideoText(c: ViewContent): boolean {
  const hasVideo = typeof c.video_link === "string" && c.video_link.trim().length > 0;
  const tpl = (c.template || "").toString().toUpperCase();
  return hasVideo || tpl.includes("VIDEO_TEXT");
}

function toYoutubeEmbed(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (u.pathname.startsWith("/embed/")) return url;
    }
    if (u.hostname === "youtu.be") {
      const id = u.pathname.replace("/", "");
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    return null;
  } catch {
    return null;
  }
}

function groupByBlock(contents: ViewContent[]) {
  const order: string[] = [];
  const map = new Map<string, ViewContent[]>();

  for (const c of contents) {
    const bid = (c.block_id ?? "no-block").toString();
    if (!map.has(bid)) {
      map.set(bid, []);
      order.push(bid);
    }
    map.get(bid)!.push(c);
  }

  for (const bid of order) {
    const arr = map.get(bid)!;
    arr.sort((a, b) => (a._index ?? 0) - (b._index ?? 0));
  }

  return order.map((bid) => ({ block_id: bid, items: map.get(bid)! }));
}

export default function ViewModule() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [data, setData] = useState<ViewModuleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [authError, setAuthError] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isAdmin = useMemo(() => authService.getCurrentUserType() === "admin", []);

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
        if (!mounted) return;

        const incoming = (res as any) || {};
        const normalized: ViewModuleData = {
          module_id: incoming.module_id,
          title: incoming.title,
          synopsis: incoming.synopsis,
          thumbnail: incoming.thumbnail,
          age_group: incoming.age_group,
          contents: (incoming.contents || []).map((c: any, idx: number) => ({
            content_id: String(c.content_id ?? crypto.randomUUID()),
            block_id: String(c.block_id ?? "no-block"),
            title: c.title,
            text: c.text,
            image: c.image, // URL
            template: c.template,
            video_link: c.video_link,
            variant: c.variant,
            _index: idx,
          })),
        };

        setData(normalized);
      } catch (e: any) {
        const message = String(e?.message || "");
        if (
          message.toLowerCase().includes("authentication") ||
          e?.status === 401 ||
          e?.statusCode === 401
        ) {
          setAuthError(true);
          setErrMsg("Você precisa estar autenticado para ver este módulo.");
        } else if (e?.status === 404 || e?.statusCode === 404) {
          setErrMsg("Módulo não encontrado.");
        } else {
          setErrMsg("Não foi possível carregar o módulo.");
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

  const groupedBlocks = useMemo(
    () => groupByBlock(data?.contents || []),
    [data?.contents]
  );
  const firstBlock = groupedBlocks[0];
  const otherBlocks = groupedBlocks.slice(1);

  const handleBack = () => {
    const userType = authService.getCurrentUserType();
    if (userType === "admin") navigate("/admin/contents", { replace: true });
    else navigate("/contents", { replace: true });
  };

  const handleEdit = () => {
    if (!id) return;
    navigate(`/create-module?mode=edit&id=${id}`);
  };

  const handleDelete = async () => {
    if (!id || deleting) return;
    const ok = window.confirm(
      "Excluir este módulo? Esta ação não pode ser desfeita."
    );
    if (!ok) return;

    try {
      setDeleting(true);
      await moduleService.deleteModule(id);
      navigate("/admin/contents");
    } catch {
      setErrMsg("Falha ao excluir o módulo.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading)
    return (
      <div className="container">
        <div className="top-bar">
          <button className="voltar-button" onClick={handleBack}>
            <ArrowIcon
              className="voltar-icon"
              color="#FFFFFF"
              circleColor="transparent"
            />{" "}
            Voltar
          </button>
        </div>
        <div className="content-section">
          <p>Carregando módulo...</p>
        </div>
      </div>
    );

  if (authError && !data) {
    return (
      <div className="container">
        <div className="top-bar">
          <button className="voltar-button" onClick={handleBack}>
            <ArrowIcon
              className="voltar-icon"
              color="#FFFFFF"
              circleColor="transparent"
            />{" "}
            Voltar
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
      <div className="top-bar">
        <button className="voltar-button" onClick={handleBack}>
          <ArrowIcon
            className="voltar-icon"
            color="#FFFFFF"
            circleColor="transparent"
          />{" "}
          Voltar
        </button>
      </div>

      <div className="background-elements">
        <FatCircleIcon
          className="bg-circle top-left"
          color="#7ABBD7"
          width={400}
          height={400}
        />
        <CircleIcon
          className="bg-circle top-right"
          color="#FDC647"
          width={300}
          height={300}
        />
        <RedHeartIcon
          className="bg-heart bottom-left"
          color="#DF3841"
          width={350}
          height={350}
        />
        <CircleGreenHeartIcon
          className="bg-circle bottom-right"
          color="#61BC55"
          width={350}
          height={350}
        />
      </div>

      <div className="content-section">
        {errMsg && (
          <div className="error-message" style={{ marginBottom: 16 }}>
            {errMsg}
          </div>
        )}

        {data ? (
          <>
            {/* HEADER */}
            <div
              className="container-title"
              style={{ marginBottom: 24, padding: 32 }}
            >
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
              <h2 className="title" style={{ marginBottom: 8 }}>
                {data.title}
              </h2>

              {/* Primeiro bloco sem fundo */}
              {firstBlock && firstBlock.items.length > 0 && (
                <div
                  className="template-reset template-typo"
                  style={{ marginTop: 16 }}
                >
                  {firstBlock.items.map((c, idx) => {
                    const template = (c.template || "")
                      .toString()
                      .toUpperCase();

                    if (template === "TEXT_HEADING") {
                      return (
                        <div
                          key={c.content_id || idx}
                          style={{
                            marginBottom: 16,
                            background: "transparent",
                          }}
                        >
                          {c.title && <h3>{c.title}</h3>}
                          <p className="break-text">{c.text || ""}</p>
                        </div>
                      );
                    }

                    if (isImageText(c)) {
                      const side = inferVariant(c);
                      return (
                        <div
                          key={c.content_id || idx}
                          className="template-typo it-row"
                        >
                          {side === "left-image" ? (
                            <>
                              {c.image && (
                                <img
                                  src={String(c.image)}
                                  alt=""
                                  className="it-img square"
                                />
                              )}
                              <div className="it-text">
                                <p className="break-text">{c.text || ""}</p>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="it-text">
                                <p className="break-text">{c.text || ""}</p>
                              </div>
                              {c.image && (
                                <img
                                  src={String(c.image)}
                                  alt=""
                                  className="it-img square"
                                />
                              )}
                            </>
                          )}
                        </div>
                      );
                    }

                    if (isVideoText(c)) {
                      const side = inferVariant(c);
                      const embed = c.video_link ? toYoutubeEmbed(String(c.video_link)) : null;
                      return (
                        <div
                          key={c.content_id || idx}
                          className="template-typo it-row"
                        >
                          {side === "left-image" ? (
                            <>
                              {c.video_link && (
                                embed ? (
                                  <iframe
                                    className="it-img square"
                                    src={embed}
                                    title="YouTube video"
                                    frameBorder={0}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    allowFullScreen
                                  />
                                ) : (
                                  <video className="it-img square" src={String(c.video_link)} controls />
                                )
                              )}
                              <div className="it-text">
                                <p className="break-text">{c.text || ""}</p>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="it-text">
                                <p className="break-text">{c.text || ""}</p>
                              </div>
                              {c.video_link && (
                                embed ? (
                                  <iframe
                                    className="it-img square"
                                    src={embed}
                                    title="YouTube video"
                                    frameBorder={0}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    allowFullScreen
                                  />
                                ) : (
                                  <video className="it-img square" src={String(c.video_link)} controls />
                                )
                              )}
                            </>
                          )}
                        </div>
                      );
                    }

                    return (
                      <div
                        key={c.content_id || idx}
                        className="template-typo"
                        style={{ marginBottom: 16 }}
                      >
                        {c.text && <p className="break-text">{c.text || ""}</p>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* OUTROS BLOCOS */}
            {otherBlocks.map(({ block_id, items }) => (
              <div
                key={block_id}
                style={{
                  background: "#d9d9d959",
                  boxShadow: "0px 2px 6px rgba(0, 0, 0, 0.1)",
                  borderRadius: 18,
                  padding: 32,
                  marginBottom: 18,
                }}
              >
                {items.map((c, idx) => {
                  const template = (c.template || "")
                    .toString()
                    .toUpperCase();

                  if (template === "TEXT_HEADING") {
                    return (
                      <div
                        key={c.content_id || idx}
                        className="template-reset template-typo"
                        style={{ marginBottom: 16 }}
                      >
                        {c.title && <h3>{c.title}</h3>}
                        <p className="break-text">{c.text || ""}</p>
                      </div>
                    );
                  }

                  if (isImageText(c)) {
                    const side = inferVariant(c);
                    return (
                      <div
                        key={c.content_id || idx}
                        className="template-reset template-typo it-row"
                      >
                        {side === "left-image" ? (
                          <>
                            {c.image && (
                              <img
                                src={String(c.image)}
                                alt=""
                                className="it-img"
                              />
                            )}
                            <div className="it-text">
                              <p className="break-text">{c.text || ""}</p>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="it-text">
                              <p className="break-text">{c.text || ""}</p>
                            </div>
                            {c.image && (
                              <img
                                src={String(c.image)}
                                alt=""
                                className="it-img"
                              />
                            )}
                          </>
                        )}
                      </div>
                    );
                  }

                  if (isVideoText(c)) {
                    const side = inferVariant(c);
                    const embed = c.video_link ? toYoutubeEmbed(String(c.video_link)) : null;
                    return (
                      <div
                        key={c.content_id || idx}
                        className="template-reset template-typo it-row"
                      >
                        {side === "left-image" ? (
                          <>
                            {c.video_link && (
                              embed ? (
                                <iframe
                                  className="it-img"
                                  src={embed}
                                  title="YouTube video"
                                  frameBorder={0}
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                  allowFullScreen
                                />
                              ) : (
                                <video className="it-img" src={String(c.video_link)} controls />
                              )
                            )}
                            <div className="it-text">
                              <p className="break-text">{c.text || ""}</p>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="it-text">
                              <p className="break-text">{c.text || ""}</p>
                            </div>
                            {c.video_link && (
                              embed ? (
                                <iframe
                                  className="it-img"
                                  src={embed}
                                  title="YouTube video"
                                  frameBorder={0}
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                  allowFullScreen
                                />
                              ) : (
                                <video className="it-img" src={String(c.video_link)} controls />
                              )
                            )}
                          </>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={c.content_id || idx}
                      className="template-reset template-typo"
                      style={{ marginBottom: 16 }}
                    >
                      <p className="break-text">{c.text || ""}</p>
                    </div>
                  );
                })}
              </div>
            ))}
          </>
        ) : (
          <div className="no-content-message">
            Nenhum conteúdo disponível para este módulo.
          </div>
        )}

        {isAdmin && (
          <div className="bottom-actions">
            <button
              className="fab-inline fab--success"
              onClick={handleEdit}
              type="button"
              title="Editar módulo"
              disabled={!id}
            >
              <Pencil size={20} />
              <span>Editar módulo</span>
            </button>

            <button
              className="fab-inline"
              onClick={handleDelete}
              type="button"
              title="Excluir módulo"
              disabled={!id || deleting}
              style={{
                backgroundColor: "#dc2626",
                color: "#fff",
                opacity: deleting ? 0.7 : 1,
              }}
            >
              <Trash2 size={20} />
              <span>{deleting ? "Excluindo…" : "Excluir módulo"}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
