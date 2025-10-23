import { useState } from "react";

import ModuleHeader from "../components/Module/ModuleHeader";
import ModuleAge from "../components/Module/ModuleAge";
import ModuleThumb from "../components/Module/ModuleThumb";
import ModuleText from "../components/Module/ModuleText";

import "../styles/Module.css";

import FatCircleIcon from "../icons/FatCircleIcon";
import CircleIcon from "../icons/CircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import PlusIcon from "../icons/PlusIcon";

import { IconButton } from "@mui/material";
import ArrowIcon from "../icons/ArrowIcon";
import { useNavigate } from "react-router-dom";
import { TemplateGallery } from "../components/Module/TemplateGallery";
import ModuleImageText from "../components/Module/ModuleImageText";
import ModuleService from "../services/moduleService";
import ModuleTextHeading from "../components/Module/ModuleTextHeading";

type ImageVariant = "left-image" | "right-image";

type ContentItem =
  | { id_content: number; type: "TEXT"; text: string }
    | {
      id_content: number;
      type: "TEXT_HEADING";
      title: string;
      body: string;
    }
  | {
      id_content: number;
      type: "IMAGE_TEXT";
      text: string;
      image: File | null;
      variant: ImageVariant;
    };

// payload usado para JSON (sem campos do servidor)
type CreateContent =
  | { type: "TEXT"; text: string }
  | {
      type: "IMAGE_TEXT";
      text: string;
      variant: ImageVariant;
      imageUrl: string;
    };

type CreateModulePayload = {
  title: string;
  synopsis: string;
  age_group: string[];
  contents: CreateContent[];
  thumbnail: string; // URL
};

export default function Module() {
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

  const [contents, setContents] = useState<ContentItem[]>([]);

  const handleRemoveContent = (id_content: number) => {
    setContents((prev) => prev.filter((c) => c.id_content !== id_content));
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

    const age_group = selectedAgeGroups(ageGroups);
    if (!title.trim()) return alert("Título é obrigatório.");
    if (!synopsis.trim()) return alert("Sinopse é obrigatória.");
    if (age_group.length === 0)
      return alert("Selecione ao menos uma faixa etária.");

   const normalizedContents: CreateContent[] = contents
  .map((c): CreateContent => {
    if (c.type === "TEXT") {
      return { type: "TEXT", text: (c.text ?? "").trim() };
    }
    if (c.type === "TEXT_HEADING") {
      const t = (c.title ?? "").trim();
      const b = (c.body ?? "").trim();
      return { type: "TEXT", text: t ? `# ${t}\n\n${b}` : b };
    }
    // IMAGE_TEXT
    return {
      type: "IMAGE_TEXT",
      text: (c.text ?? "").trim(),
      variant: c.variant,
      imageUrl: MOCK_IMG(),
    };
  })
  .filter((c) =>
    c.type === "TEXT" ? c.text.length > 0 : (c as any).text.length > 0
  );

    if (normalizedContents.length === 0)
      return alert("Adicione ao menos um conteúdo.");

    // você guarda File no estado; como está salvando via JSON, envie URL mock
    const thumbnailUrl = MOCK_IMG();

    const payload: CreateModulePayload = {
      title: title.trim(),
      synopsis: synopsis.trim(),
      age_group,
      contents: normalizedContents,
      thumbnail: thumbnailUrl,
    };

    try {
      setSaving(true);
      const created = await ModuleService.createModule(payload);
      console.log("✅ Module created:", created);
      alert("Módulo salvo com sucesso.");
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
    const id = Date.now();

    switch (templateId) {
      case "text-simple":
        setContents((prev) => [
          ...prev,
          { id_content: id, type: "TEXT", text: "Digite seu texto aqui..." },
        ]);
        break;
      case "text-heading":
  setContents((prev) => [
    ...prev,
    {
      id_content: id,
      type: "TEXT_HEADING",
      title: "Digite seu título aqui",
      body: "Digite seu texto aqui...",
    },
  ]);
  break;

      case "text-heading":
        setContents((prev) => [
          ...prev,
          {
            id_content: id,
            type: "TEXT",
            text: "# Digite seu título aqui\n\nDigite seu texto aqui...",
          },
        ]);
        break;

      case "image-text-lr": {
        const variant: ImageVariant =
          variantId === "right-image" ? "right-image" : "left-image";
        setContents((prev) => [
          ...prev,
          {
            id_content: id,
            type: "IMAGE_TEXT",
            text: "Adicione seu texto aqui...",
            image: null,
            variant,
          },
        ]);
        break;
      }

      default:
        if (templateId.startsWith("text-")) {
          setContents((prev) => [
            ...prev,
            { id_content: id, type: "TEXT", text: "Digite seu texto aqui..." },
          ]);
        }
        break;
    }

    setIsGalleryOpen(false);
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

      {contents.map((content, index) => {
  if (content.type === "TEXT") {
    return (
      <div key={content.id_content} style={{ position: "relative", marginBottom: 16 }}>
        <ModuleText
          text={content.text}
          setText={(newText) =>
            setContents((prev) => {
              const copy = [...prev];
              const cur = copy[index] as Extract<ContentItem, { type: "TEXT" }>;
              copy[index] = { ...cur, text: newText };
              return copy;
            })
          }
        />
        <button className="remove-btn" style={{ position: "absolute", top: 5, right: 5 }}
          onClick={() => handleRemoveContent(content.id_content)}>✕</button>
      </div>
    );
  }

  if (content.type === "TEXT_HEADING") {
    return (
      <div key={content.id_content} style={{ position: "relative", marginBottom: 16 }}>
        <ModuleTextHeading
          title={content.title}
          body={content.body}
          setTitle={(v) =>
            setContents((prev) => {
              const copy = [...prev];
              const cur = copy[index] as Extract<ContentItem, { type: "TEXT_HEADING" }>;
              copy[index] = { ...cur, title: v };
              return copy;
            })
          }
          setBody={(v) =>
            setContents((prev) => {
              const copy = [...prev];
              const cur = copy[index] as Extract<ContentItem, { type: "TEXT_HEADING" }>;
              copy[index] = { ...cur, body: v };
              return copy;
            })
          }
        />
        <button className="remove-btn" style={{ position: "absolute", top: 5, right: 5 }}
          onClick={() => handleRemoveContent(content.id_content)}>✕</button>
      </div>
    );
  }

  // IMAGE_TEXT permanece igual…
  const c = content as Extract<ContentItem, { type: "IMAGE_TEXT" }>;
  return (
    <div key={c.id_content} style={{ position: "relative", marginBottom: 16 }}>
      <ModuleImageText
        text={c.text}
        image={c.image}
        variant={c.variant}
        setText={(newText) =>
          setContents((prev) => {
            const copy = [...prev];
            const cur = copy[index] as Extract<ContentItem, { type: "IMAGE_TEXT" }>;
            copy[index] = { ...cur, text: newText };
            return copy;
          })
        }
        setImage={(file) =>
          setContents((prev) => {
            const copy = [...prev];
            const cur = copy[index] as Extract<ContentItem, { type: "IMAGE_TEXT" }>;
            copy[index] = { ...cur, image: file };
            return copy;
          })
        }
        setVariant={(v) =>
          setContents((prev) => {
            const copy = [...prev];
            const cur = copy[index] as Extract<ContentItem, { type: "IMAGE_TEXT" }>;
            copy[index] = { ...cur, variant: v };
            return copy;
          })
        }
      />
      <button className="remove-btn" style={{ position: "absolute", top: 5, right: 5 }}
        onClick={() => handleRemoveContent(c.id_content)}>✕</button>
    </div>
  );
})}


        <IconButton
          className="plus-btn"
          onClick={() => setIsGalleryOpen(true)}
          title="Adicionar via Template"
        >
          <PlusIcon color="#76BCD7" width="3rem" height="3rem" />
        </IconButton>

        <button className="save-btn" onClick={handleSave} disabled={saving}>
          {saving ? "Salvando..." : "Salvar"}
        </button>
      </div>

      <TemplateGallery
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        onTemplateSelect={handleTemplateSelect}
      />
    </div>
  );
}
