import { useEffect, useState } from "react";
import { Layout, Layers, Trash2, CheckCircle2 } from "lucide-react";

import ModuleHeader from "../components/Module/ModuleHeader";
import ModuleAge from "../components/Module/ModuleAge";
import ModuleThumb from "../components/Module/ModuleThumb";
import ModuleText from "../components/Module/ModuleText";

import "../styles/Module.css";

import FatCircleIcon from "../icons/FatCircleIcon";
import CircleIcon from "../icons/CircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";

import ArrowIcon from "../icons/ArrowIcon";
import { useNavigate, useSearchParams } from "react-router-dom";
import { TemplateGallery } from "../components/Module/TemplateGallery";
import ModuleImageText from "../components/Module/ModuleImageText";
import ModuleService from "../services/moduleService";
import ModuleTextHeading from "../components/Module/ModuleTextHeading";

import authService from "../services/authService";
import ModuleVideoText from "../components/Module/ModuleVideoText";

type ImageVariant = "left-image" | "right-image";

type ContentItem =
  | { id_content: number; type: "TEXT"; text: string }
  | { id_content: number; type: "TEXT_HEADING"; title: string; body: string }
  | {
    id_content: number;
    type: "IMAGE_TEXT";
    text: string;
    image: File | string | null;
    variant: ImageVariant;
  }
  | {
    id_content: number;
    type: "VIDEO_TEXT";
    text: string;
    url: string;
    variant: ImageVariant;
  };

type Block = { id_block: number; items: ContentItem[] };

type ContentCreateDto = {
  title?: string;
  text?: string;
  image?: string;
  video_link?: string;
  template: "TEXT" | "TEXT_HEADING" | "IMAGE_TEXT" | "VIDEO_TEXT";
  variant: string;
  block_id: string;
};

type ModuleCardRequestDto = {
  module_id: string;
  title: string;
  synopsis: string;
  thumbnail: string;
  age_group: string[];
  contents: ContentCreateDto[];
};

const S3_BUCKET = import.meta.env.VITE_S3_BUCKET as string;
const S3_REGION = import.meta.env.VITE_S3_REGION as string;

// monta chave e URL do objeto
const buildObjectKey = (file: File) => {
  const ext = file.name.includes(".")
    ? file.name.substring(file.name.lastIndexOf("."))
    : "";
  const id = crypto.randomUUID();
  return `uploads/${id}${ext}`;
};

const buildObjectUrl = (key: string) =>
  `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com/${encodeURIComponent(
    key
  )}`;

// overlay simples com spinner SVG
const SavingOverlay = ({ isEdit }: { isEdit: boolean }) => (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: "rgba(15,23,42,0.55)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 9999,
      backdropFilter: "blur(2px)",
    }}
  >
    <div
      style={{
        background: "#ffffff",
        borderRadius: 16,
        padding: "20px 28px",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
        boxShadow: "0 10px 30px rgba(15,23,42,0.25)",
        maxWidth: "90%",
      }}
    >
      <svg
        width="32"
        height="32"
        viewBox="0 0 50 50"
        aria-hidden="true"
        role="presentation"
      >
        <circle
          cx="25"
          cy="25"
          r="20"
          fill="none"
          stroke="#0f766e"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="90 150"
          strokeDashoffset="0"
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 25 25"
            to="360 25 25"
            dur="0.9s"
            repeatCount="indefinite"
          />
        </circle>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span
          style={{
            fontWeight: 600,
            fontSize: 16,
            color: "#0f172a",
          }}
        >
          {isEdit ? "Atualizando módulo…" : "Salvando módulo…"}
        </span>
        <span
          style={{
            fontSize: 13,
            color: "#64748b",
          }}
        >
          Não feche a página, estamos enviando as imagens e o conteúdo.
        </span>
      </div>
    </div>
  </div>
);

export default function Module() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode");
  const editId = searchParams.get("id") ?? undefined;
  const isEdit = mode === "edit" && !!editId;

  const [blocks, setBlocks] = useState<Block[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<number | null>(null);
  const navigate = useNavigate();
  const [title, setTitle] = useState("TÍTULO");
  const [synopsis, setSynopsis] = useState("");
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [originalThumbnailUrl, setOriginalThumbnailUrl] = useState<string | null>(
    null
  );
  const [step, setStep] = useState(1);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [moduleId, setModuleId] = useState<string | null>(null);

  const [ageGroups, setAgeGroups] = useState({
    "até 3 anos": false,
    "4 a 6 anos": false,
    "7 a 12 anos": false,
    "13 a 17 anos": false,
  });

  // -------- Helpers --------
  const selectedAgeGroups = (m: Record<string, boolean>) =>
    Object.entries(m)
      .filter(([, v]) => v)
      .map(([k]) => k);

  // upload anônimo (bucket aceitando PutObject público)
  const uploadToS3 = async (file: File): Promise<string> => {
    if (!S3_BUCKET || !S3_REGION) {
      throw new Error("S3_BUCKET ou S3_REGION não configurados");
    }

    const key = buildObjectKey(file);
    const url = buildObjectUrl(key);

    const res = await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": file.type || "application/octet-stream",
      },
      body: file,
    });

    if (!res.ok) {
      console.log(res);
      throw new Error("Falha ao enviar arquivo para o S3 (PUT anônimo).");
    }

    return url; // URL pública do objeto
  };

  const ensureUrl = async (
    img: File | string | null
  ): Promise<string | undefined> => {
    if (!img) return undefined;
    if (typeof img === "string") return img;
    return uploadToS3(img);
  };

  const inferVariant = (tplOrVariant?: string): ImageVariant => {
    const v = (tplOrVariant || "").toLowerCase();
    if (v.includes("right")) return "right-image";
    return "left-image";
  };

  // -------- Edit: carregar dados existentes --------
  useEffect(() => {
    if (!isEdit || !editId) return;

    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await ModuleService.getModuleById(editId);
        if (!mounted) return;

        const incoming = (res as any) || {};
        setModuleId(incoming.module_id ?? editId);

        setTitle(incoming.title ?? "TÍTULO");
        setSynopsis(incoming.synopsis ?? "");
        const ag: string[] = Array.isArray(incoming.age_group)
          ? incoming.age_group
          : [];
        setAgeGroups({
          "até 3 anos": ag.includes("até 3 anos"),
          "4 a 6 anos": ag.includes("4 a 6 anos"),
          "7 a 12 anos": ag.includes("7 a 12 anos"),
          "13 a 17 anos": ag.includes("13 a 17 anos"),
        });

        const thumbUrl: string | null = incoming.thumbnail ?? null;
        setOriginalThumbnailUrl(thumbUrl);

        const contents = Array.isArray(incoming.contents)
          ? incoming.contents
          : [];
        const map = new Map<string, any[]>();
        contents.forEach((c: any, idx: number) => {
          const bid = String(c.block_id ?? "no-block");
          if (!map.has(bid)) map.set(bid, []);
          map.get(bid)!.push({
            ...c,
            _idx: typeof c._index === "number" ? c._index : idx,
          });
        });

        const newBlocks: Block[] = [];
        for (const [bid, arr] of map.entries()) {
          const sorted = arr.sort((a, b) => a._idx - b._idx);
          const items: ContentItem[] = sorted.map((c: any) => {
            const tpl = (c.template ?? "").toString().toUpperCase();
            const variant = inferVariant(c.variant || c.template);

            if (tpl === "TEXT") {
              return {
                id_content: Date.now() + Math.random(),
                type: "TEXT",
                text: c.text ?? "",
              };
            }

            if (tpl === "TEXT_HEADING") {
              return {
                id_content: Date.now() + Math.random(),
                type: "TEXT_HEADING",
                title: c.title ?? "",
                body: c.text ?? "",
              };
            }

            if (tpl === "VIDEO_TEXT") {
              return {
                id_content: Date.now() + Math.random(),
                type: "VIDEO_TEXT",
                text: c.text ?? "",
                url: typeof c.video_link === "string" ? c.video_link : "",
                variant,
              };
            }

            if (tpl === "IMAGE_TEXT") {
              return {
                id_content: Date.now() + Math.random(),
                type: "IMAGE_TEXT",
                text: c.text ?? "",
                image: typeof c.image === "string" ? c.image : null,
                variant,
              };
            }

            if (c.video_link) {
              return {
                id_content: Date.now() + Math.random(),
                type: "VIDEO_TEXT",
                text: c.text ?? "",
                url: String(c.video_link),
                variant,
              };
            }

            return {
              id_content: Date.now() + Math.random(),
              type: "IMAGE_TEXT",
              text: c.text ?? "",
              image: typeof c.image === "string" ? c.image : null,
              variant,
            };
          });

          newBlocks.push({
            id_block: Number.isNaN(Number(bid))
              ? Date.now() + Math.random()
              : Number(bid),
            items,
          });
        }

        setBlocks(newBlocks);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [isEdit, editId]);

  // -------- UI actions --------
  const addBlock = () => {
    const id_block = Date.now();
    setBlocks((prev) => [...prev, { id_block, items: [] }]);
  };

  const removeBlock = (id_block: number) => {
    setBlocks((prev) => prev.filter((b) => b.id_block !== id_block));
  };

  const removeItem = (id_block: number, id_content: number) => {
    setBlocks((prev) =>
      prev.map((b) =>
        b.id_block === id_block
          ? { ...b, items: b.items.filter((i) => i.id_content !== id_content) }
          : b
      )
    );
  };

  const openGalleryForBlock = (id_block: number) => {
    setSelectedBlockId(id_block);
    setIsGalleryOpen(true);
  };

// -------- Save (create/update) --------
const handleSave = async () => {
  if (saving) return;

  const age_group = selectedAgeGroups(ageGroups);
  if (!title.trim()) return alert("Título é obrigatório.");
  if (!synopsis.trim()) return alert("Sinopse é obrigatória.");
  if (age_group.length === 0)
    return alert("Selecione ao menos uma faixa etária.");

  try {
    setSaving(true);

    const contents: ContentCreateDto[] = [];

    for (const block of blocks) {
      for (const item of block.items) {
        const block_id = String(block.id_block);

        if (item.type === "TEXT") {
          const text = (item.text ?? "").trim();
          if (!text) continue;
          contents.push({
            template: "TEXT",
            variant: "default",
            text,
            block_id,
          });
        } else if (item.type === "TEXT_HEADING") {
          const t = (item.title ?? "").trim();
          const b = (item.body ?? "").trim();
          if (!t && !b) continue;
          contents.push({
            template: "TEXT_HEADING",
            variant: "default",
            title: t || undefined,
            text: b || undefined,
            block_id,
          });
        } else if (item.type === "VIDEO_TEXT") {
          const text = (item.text ?? "").trim();
          const url = (item.url ?? "").trim();
          if (!text) continue;

          contents.push({
            template: "VIDEO_TEXT",
            variant: item.variant,
            text,
            video_link: url || undefined,
            block_id,
          });
        } else {
          const text = (item.text ?? "").trim();
          if (!text) continue;
          const image = await ensureUrl(item.image);
          contents.push({
            template: "IMAGE_TEXT",
            variant: item.variant,
            text,
            image,
            block_id,
          });
        }
      }
    }

    if (contents.length === 0) {
      alert("Adicione ao menos um conteúdo.");
      return;
    }

    const thumbnailUrl =
      (thumbnail && (await ensureUrl(thumbnail))) ||
      (isEdit ? originalThumbnailUrl || undefined : undefined);

    if (!thumbnailUrl) {
      alert("Selecione uma imagem de capa para o módulo.");
      return;
    }

    const payload: ModuleCardRequestDto = {
      module_id: isEdit ? (moduleId ?? (editId as string)) : crypto.randomUUID(),
      title: title.trim(),
      synopsis: synopsis.trim(),
      thumbnail: thumbnailUrl,
      age_group,
      contents,
    };

    console.log("payload", payload);

    if (isEdit) {
      if (typeof (ModuleService as any).updateModule === "function") {
        await (ModuleService as any).updateModule(payload.module_id, payload);
      } else {
        await ModuleService.createModule(payload);
      }
      navigate(`/view-module/${payload.module_id}`);
    } else {
      const created = await ModuleService.createModule(payload);
      const newId = (created && created.module_id) || payload.module_id;
      navigate(`/view-module/${newId}`);
    }
  } catch (err) {
    console.error(err);
    alert(isEdit ? "Falha ao atualizar módulo." : "Falha ao salvar módulo.");
  } finally {
    setSaving(false);
  }
};

  const handleVoltar = () => {
    if (step === 2) setStep(1);
    else {
      const userType = authService.getCurrentUserType();
      if (userType === "admin") {
        navigate("/admin/contents");
      } else {
        navigate("/contents");
      }
    }
  };

  const handleTemplateSelect = (templateId: string, variantId?: string) => {
    const id_content = Date.now();
    const patchItem = (): ContentItem => {
      switch (templateId) {
        case "text-simple":
          return { id_content, type: "TEXT", text: "Digite seu texto aqui..." };
        case "text-heading":
          return {
            id_content,
            type: "TEXT_HEADING",
            title: "Digite seu título",
            body: "Digite seu texto aqui...",
          };
        case "image-text-lr": {
          const variant: ImageVariant =
            variantId === "right-image" ? "right-image" : "left-image";
          return {
            id_content,
            type: "IMAGE_TEXT",
            text: "Adicione seu texto aqui...",
            image: null,
            variant,
          };
        }
        case "video-text-lr": {
          const variant: ImageVariant =
            variantId === "right-image" ? "right-image" : "left-image";
          return {
            id_content,
            type: "VIDEO_TEXT",
            text: "Adicione seu texto aqui...",
            url: "",
            variant,
          };
        }
        default:
          return { id_content, type: "TEXT", text: "Digite seu texto aqui..." };
      }
    };

    setBlocks((prev) =>
      prev.map((b) =>
        (selectedBlockId ?? b.id_block) === b.id_block
          ? { ...b, items: [...b.items, patchItem()] }
          : b
      )
    );

    setIsGalleryOpen(false);
    setSelectedBlockId(null);
  };

  // -------- Render --------
  if (loading) {
    return (
      <div className="container">
        <div className="top-bar">
          <button className="voltar-button" onClick={handleVoltar}>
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
  }

  return (
    <>
      <div className="container">
        {!isGalleryOpen && (
          <div className="top-bar">
            <button className="voltar-button" onClick={handleVoltar}>
              <ArrowIcon
                className="voltar-icon"
                color="#FFFFFF"
                circleColor="transparent"
              />{" "}
              Voltar
            </button>
          </div>
        )}

        <div className="background-elements">
          <FatCircleIcon
            className="bg-circle top-left"
            color="#7ABBD7"
            width="40rem"
            height="40rem"
          />
          <CircleIcon
            className="bg-circle top-right"
            color="#FDC647"
            width="30rem"
            height="30rem"
          />
          <RedHeartIcon
            className="bg-heart bottom-left"
            color="#DF3841"
            width="35rem"
            height="35rem"
          />
          <CircleGreenHeartIcon
            className="bg-circle bottom-right"
            color="#61BC55"
            width="35rem"
            height="35rem"
          />
        </div>

        <div className="content-section">
          <ModuleHeader
            title={title}
            setTitle={setTitle}
            synopsis={synopsis}
            setSynopsis={setSynopsis}
          />
          <ModuleAge ageGroups={ageGroups} setAgeGroups={setAgeGroups} />
          <ModuleThumb thumbnail={thumbnail} setThumbnail={setThumbnail} />

          {blocks.map((block) => (
            <div
              key={block.id_block}
              style={{
                background: "#f1f5f9",
                border: "2px solid #e2e8f0",
                borderRadius: 18,
                padding: 16,
                marginBottom: 18,
                opacity: saving ? 0.7 : 1,
                pointerEvents: saving ? "none" : "auto",
                transition: "opacity 0.2s ease",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  justifyContent: "flex-end",
                  marginBottom: 8,
                }}
              >
                <button
                  className="icon-btn icon-btn--template"
                  onClick={() => openGalleryForBlock(block.id_block)}
                  title="Adicionar template ao bloco"
                  disabled={saving}
                >
                  <Layout size={18} />
                  <span className="label">Template</span>
                </button>

                <button
                  className="icon-btn icon-btn--danger"
                  onClick={() => removeBlock(block.id_block)}
                  title="Remover bloco"
                  disabled={saving}
                >
                  <Trash2 size={18} />
                  <span className="label">Remover</span>
                </button>
              </div>

              {block.items.length === 0 && (
                <div
                  style={{
                    border: "2px dashed #cbd5e1",
                    borderRadius: 12,
                    padding: 16,
                    textAlign: "center",
                    color: "#64748b",
                  }}
                >
                  Nenhum template. Clique em “Template”.
                </div>
              )}

              {block.items.map((content, index) => {
                const spacer = (
                  <div
                    key={`sp-${content.id_content}`}
                    style={{ height: 16 }}
                  />
                );

                if (content.type === "TEXT") {
                  return (
                    <div key={content.id_content}>
                      <div style={{ position: "relative" }}>
                        <ModuleText
                          text={content.text}
                          setText={(newText) =>
                            setBlocks((prev) =>
                              prev.map((b) =>
                                b.id_block === block.id_block
                                  ? {
                                    ...b,
                                    items: b.items.map((it, i) =>
                                      i === index
                                        ? {
                                          ...(it as Extract<
                                            ContentItem,
                                            { type: "TEXT" }
                                          >),
                                          text: newText,
                                        }
                                        : it
                                    ),
                                  }
                                  : b
                              )
                            )
                          }
                        />
                        <button
                          className="remove-btn"
                          style={{ position: "absolute", top: 5, right: 5 }}
                          onClick={() =>
                            removeItem(block.id_block, content.id_content)
                          }
                          disabled={saving}
                        >
                          ✕
                        </button>
                      </div>
                      {spacer}
                    </div>
                  );
                }

                if (content.type === "VIDEO_TEXT") {
                  const v = content as Extract<
                    ContentItem,
                    { type: "VIDEO_TEXT" }
                  >;
                  return (
                    <div key={v.id_content} style={{ position: "relative" }}>
                      <ModuleVideoText
                        text={v.text}
                        url={v.url}
                        variant={v.variant}
                        setText={(newText) =>
                          setBlocks((prev) =>
                            prev.map((b) =>
                              b.id_block === block.id_block
                                ? {
                                  ...b,
                                  items: b.items.map((it, i) =>
                                    i === index
                                      ? { ...(it as any), text: newText }
                                      : it
                                  ),
                                }
                                : b
                            )
                          )
                        }
                        setUrl={(newUrl) =>
                          setBlocks((prev) =>
                            prev.map((b) =>
                              b.id_block === block.id_block
                                ? {
                                  ...b,
                                  items: b.items.map((it, i) =>
                                    i === index
                                      ? { ...(it as any), url: newUrl }
                                      : it
                                  ),
                                }
                                : b
                            )
                          )
                        }
                        setVariant={(vv) =>
                          setBlocks((prev) =>
                            prev.map((b) =>
                              b.id_block === block.id_block
                                ? {
                                  ...b,
                                  items: b.items.map((it, i) =>
                                    i === index
                                      ? { ...(it as any), variant: vv }
                                      : it
                                  ),
                                }
                                : b
                            )
                          )
                        }
                      />
                      <button
                        className="remove-btn"
                        style={{ position: "absolute", top: 5, right: 5 }}
                        onClick={() => removeItem(block.id_block, v.id_content)}
                        disabled={saving}
                      >
                        ✕
                      </button>
                    </div>
                  );
                }

                if (content.type === "TEXT_HEADING") {
                  return (
                    <div key={content.id_content}>
                      <div style={{ position: "relative" }}>
                        <ModuleTextHeading
                          title={content.title}
                          body={content.body}
                          setTitle={(v) =>
                            setBlocks((prev) =>
                              prev.map((b) =>
                                b.id_block === block.id_block
                                  ? {
                                    ...b,
                                    items: b.items.map((it, i) =>
                                      i === index
                                        ? {
                                          ...(it as Extract<
                                            ContentItem,
                                            { type: "TEXT_HEADING" }
                                          >),
                                          title: v,
                                        }
                                        : it
                                    ),
                                  }
                                  : b
                              )
                            )
                          }
                          setBody={(v) =>
                            setBlocks((prev) =>
                              prev.map((b) =>
                                b.id_block === block.id_block
                                  ? {
                                    ...b,
                                    items: b.items.map((it, i) =>
                                      i === index
                                        ? {
                                          ...(it as Extract<
                                            ContentItem,
                                            { type: "TEXT_HEADING" }
                                          >),
                                          body: v,
                                        }
                                        : it
                                    ),
                                  }
                                  : b
                              )
                            )
                          }
                        />
                        <button
                          className="remove-btn"
                          style={{ position: "absolute", top: 5, right: 5 }}
                          onClick={() =>
                            removeItem(block.id_block, content.id_content)
                          }
                          disabled={saving}
                        >
                          ✕
                        </button>
                      </div>
                      {spacer}
                    </div>
                  );
                }

                const c = content as Extract<
                  ContentItem,
                  { type: "IMAGE_TEXT" }
                >;
                return (
                  <div key={c.id_content}>
                    <div style={{ position: "relative" }}>
                      <ModuleImageText
                        text={c.text}
                        image={c.image}
                        variant={c.variant}
                        setText={(newText) =>
                          setBlocks((prev) =>
                            prev.map((b) =>
                              b.id_block === block.id_block
                                ? {
                                  ...b,
                                  items: b.items.map((it, i) =>
                                    i === index
                                      ? {
                                        ...(it as Extract<
                                          ContentItem,
                                          { type: "IMAGE_TEXT" }
                                        >),
                                        text: newText,
                                      }
                                      : it
                                  ),
                                }
                                : b
                            )
                          )
                        }
                        setImage={(file) =>
                          setBlocks((prev) =>
                            prev.map((b) =>
                              b.id_block === block.id_block
                                ? {
                                  ...b,
                                  items: b.items.map((it, i) =>
                                    i === index
                                      ? {
                                        ...(it as Extract<
                                          ContentItem,
                                          { type: "IMAGE_TEXT" }
                                        >),
                                        image: file,
                                      }
                                      : it
                                  ),
                                }
                                : b
                            )
                          )
                        }
                        setVariant={(v) =>
                          setBlocks((prev) =>
                            prev.map((b) =>
                              b.id_block === block.id_block
                                ? {
                                  ...b,
                                  items: b.items.map((it, i) =>
                                    i === index
                                      ? {
                                        ...(it as Extract<
                                          ContentItem,
                                          { type: "IMAGE_TEXT" }
                                        >),
                                        variant: v,
                                      }
                                      : it
                                  ),
                                }
                                : b
                            )
                          )
                        }
                      />
                      <button
                        className="remove-btn"
                        style={{ position: "absolute", top: 5, right: 5 }}
                        onClick={() =>
                          removeItem(block.id_block, content.id_content)
                        }
                        disabled={saving}
                      >
                        ✕
                      </button>
                    </div>
                    {spacer}
                  </div>
                );
              })}
            </div>
          ))}

          <div className="bottom-actions">
            <button
              className="fab-inline fab--success"
              onClick={addBlock}
              title="Novo bloco"
              type="button"
              disabled={saving}
            >
              <Layers size={20} />
              <span>Novo bloco</span>
            </button>

            <button
              className="fab-inline fab--primary"
              onClick={handleSave}
              disabled={saving}
              title={isEdit ? "Atualizar módulo" : "Salvar módulo"}
              type="button"
            >
              <CheckCircle2 size={20} />
              <span>
                {saving
                  ? isEdit
                    ? "Atualizando…"
                    : "Salvando…"
                  : isEdit
                    ? "Atualizar módulo"
                    : "Salvar módulo"}
              </span>
            </button>
          </div>
        </div>

        <TemplateGallery
          isOpen={isGalleryOpen}
          onClose={() => {
            setIsGalleryOpen(false);
            setSelectedBlockId(null);
          }}
          onTemplateSelect={handleTemplateSelect}
        />
      </div>

      {saving && <SavingOverlay isEdit={isEdit} />}
    </>
  );
}