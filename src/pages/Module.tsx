import { useState } from "react";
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
import { useNavigate } from "react-router-dom";
import { TemplateGallery } from "../components/Module/TemplateGallery";
import ModuleImageText from "../components/Module/ModuleImageText";
import ModuleService from "../services/moduleService";
import ModuleTextHeading from "../components/Module/ModuleTextHeading";

type ImageVariant = "left-image" | "right-image";

type ContentItem =
  | { id_content: number; type: "TEXT"; text: string }
  | { id_content: number; type: "TEXT_HEADING"; title: string; body: string }
  | { id_content: number; type: "IMAGE_TEXT"; text: string; image: File | null; variant: ImageVariant };

type CreateContent =
  | { type: "TEXT"; text: string }
  | { type: "IMAGE_TEXT"; text: string; variant: ImageVariant; imageUrl: string };

type Block = { id_block: number; items: ContentItem[] };

type CreateModulePayload = {
  title: string;
  synopsis: string;
  age_group: string[];
  contents: CreateContent[]; // flatten dos blocos, em ordem
  thumbnail: string;
};

type ContentCreateDto = {
  title?: string;
  text?: string;
  image?: string;
  video_link?: string;
  template: "TEXT" | "TEXT_HEADING" | "IMAGE_TEXT";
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

export default function Module() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<number | null>(null);
  const navigate = useNavigate();
  const [title, setTitle] = useState("TÍTULO");
  const [synopsis, setSynopsis] = useState("");
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [step, setStep] = useState(1);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [ageGroups, setAgeGroups] = useState({
    "até 3 anos": false,
    "4 a 6 anos": false,
    "7 a 12 anos": false,
    "13 a 17 anos": false,
  });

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

  // helper: map -> selected array
  const selectedAgeGroups = (m: Record<string, boolean>) =>
    Object.entries(m)
      .filter(([, v]) => v)
      .map(([k]) => k);

  const MOCK_IMG = () =>
    `https://picsum.photos/seed/${crypto.randomUUID()}/800/600`;

  const handleSave = async () => {
    if (saving) return;

    // 1) Validar campos básicos
    const age_group = selectedAgeGroups(ageGroups);
    if (!title.trim()) return alert("Título é obrigatório.");
    if (!synopsis.trim()) return alert("Sinopse é obrigatória.");
    if (age_group.length === 0) return alert("Selecione ao menos uma faixa etária.");

    // 2) Normalizar conteúdos por bloco -> ContentCreateDto[]
    const contents: ContentCreateDto[] = blocks.flatMap((block) => {
      return block.items
        .map((item): ContentCreateDto | null => {
          const block_id = String(block.id_block);

          switch (item.type) {
            case "TEXT": {
              const text = (item.text ?? "").trim();
              if (!text) return null; // ignora vazio
              return {
                template: "TEXT",
                variant: "default",
                text,
                block_id,
              };
            }

            case "TEXT_HEADING": {
              const title = (item.title ?? "").trim();
              const body = (item.body ?? "").trim();
              if (!title && !body) return null;
              return {
                template: "TEXT_HEADING",
                variant: "default",
                title: title || undefined,
                text: body || undefined,
                block_id,
              };
            }

            case "IMAGE_TEXT": {
              const text = (item.text ?? "").trim();
              if (!text) return null;
              // Como você guarda File no estado, por enquanto usa URL mock
              const image = MOCK_IMG();
              return {
                template: "IMAGE_TEXT",
                variant: item.variant, // "left-image" | "right-image"
                text,
                image,
                block_id,
              };
            }

            default:
              return null;
          }
        })
        .filter((c): c is ContentCreateDto => c !== null);
    });

    if (contents.length === 0) {
      return alert("Adicione ao menos um conteúdo.");
    }

    // 3) Tratar thumbnail (por enquanto mock)
    const thumbnailUrl = MOCK_IMG();

    // 4) Montar payload compatível com ModuleCardRequestDto
    const payload: ModuleCardRequestDto = {
      module_id: crypto.randomUUID(),     // se o backend gerar, pode aceitar esse e sobrescrever
      title: title.trim(),
      synopsis: synopsis.trim(),
      thumbnail: thumbnailUrl,
      age_group,
      contents,
    };

    try {
      setSaving(true);
      console.log(payload)
      const created = await ModuleService.createModule(payload);
      console.log("✅ Module created:", created);
      alert("Módulo salvo com sucesso.");
      // opcional: navegar após salvar
      // navigate("/contents");
    } catch (err) {
      console.error(err);
      alert("Falha ao salvar módulo.");
    } finally {
      setSaving(false);
    }
  };

  const handleVoltar = () => {
    if (step === 2) setStep(1);
    else navigate("/contents");
  };

  const handleTemplateSelect = (templateId: string, variantId?: string) => {
    const id_content = Date.now();
    const patchItem = (): ContentItem => {
      switch (templateId) {
        case "text-simple":
          return { id_content, type: "TEXT", text: "Digite seu texto aqui..." };
        case "text-heading":
          return { id_content, type: "TEXT_HEADING", title: "Digite seu título aqui", body: "Digite seu texto aqui..." };
        case "image-text-lr": {
          const variant: ImageVariant = variantId === "right-image" ? "right-image" : "left-image";
          return { id_content, type: "IMAGE_TEXT", text: "Adicione seu texto aqui...", image: null, variant };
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

  return (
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
            }}
          >
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginBottom: 8 }}>
              <button
                className="icon-btn icon-btn--template"
                onClick={() => openGalleryForBlock(block.id_block)}
                title="Adicionar template ao bloco"
              >
                <Layout size={18} />
                <span className="label">Template</span>
              </button>

              <button
                className="icon-btn icon-btn--danger"
                onClick={() => removeBlock(block.id_block)}
                title="Remover bloco"
              >
                <Trash2 size={18} />
                <span className="label">Remover</span>
              </button>
            </div>

            {/* Templates dentro do bloco */}
            {block.items.length === 0 && (
              <div style={{ border: "2px dashed #cbd5e1", borderRadius: 12, padding: 16, textAlign: "center", color: "#64748b" }}>
                Nenhum template. Clique em “Template”.
              </div>
            )}

            {block.items.map((content, index) => {
              const spacer = <div key={`sp-${content.id_content}`} style={{ height: 16 }} />; // espaço entre templates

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
                                    i === index ? { ...(it as Extract<ContentItem, { type: "TEXT" }>), text: newText } : it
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
                        onClick={() => removeItem(block.id_block, content.id_content)}
                      >
                        ✕
                      </button>
                    </div>
                    {spacer}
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
                                    i === index ? { ...(it as Extract<ContentItem, { type: "TEXT_HEADING" }>), title: v } : it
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
                                    i === index ? { ...(it as Extract<ContentItem, { type: "TEXT_HEADING" }>), body: v } : it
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
                        onClick={() => removeItem(block.id_block, content.id_content)}
                      >
                        ✕
                      </button>
                    </div>
                    {spacer}
                  </div>
                );
              }

              // IMAGE_TEXT
              const c = content as Extract<ContentItem, { type: "IMAGE_TEXT" }>;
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
                                  i === index ? { ...(it as Extract<ContentItem, { type: "IMAGE_TEXT" }>), text: newText } : it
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
                                  i === index ? { ...(it as Extract<ContentItem, { type: "IMAGE_TEXT" }>), image: file } : it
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
                                  i === index ? { ...(it as Extract<ContentItem, { type: "IMAGE_TEXT" }>), variant: v } : it
                                ),
                              }
                              : b
                          )
                        )
                      }
                    />
                    <button className="remove-btn" style={{ position: "absolute", top: 5, right: 5 }} onClick={() => removeItem(block.id_block, content.id_content)} > ✕ </button>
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
          >
            <Layers size={20} />
            <span>Novo bloco</span>
          </button>

          <button
            className="fab-inline fab--primary"
            onClick={handleSave}
            disabled={saving}
            title="Salvar módulo"
            type="button"
          >
            <CheckCircle2 size={20} />
            <span>{saving ? "Salvando…" : "Salvar módulo"}</span>
          </button>
        </div>
      </div>

      <TemplateGallery
        isOpen={isGalleryOpen}
        onClose={() => { setIsGalleryOpen(false); setSelectedBlockId(null); }}
        onTemplateSelect={handleTemplateSelect}
      />
    </div>
  );
}
