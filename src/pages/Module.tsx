import { useState } from "react";

import ModuleHeader from "../components/Module/ModuleHeader";
import ModuleAge from "../components/Module/ModuleAge";
import ModuleThumb from "../components/Module/ModuleThumb";
// import ModuleText from "../components/Module/ModuleText";

import "../styles/Module.css";

import FatCircleIcon from "../icons/FatCircleIcon";
import CircleIcon from "../icons/CircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import PlusIcon from "../icons/PlusIcon";

import { IconButton } from "@mui/material";
import ArrowIcon from "../icons/ArrowIcon";
import { useNavigate } from "react-router-dom";
import { MoreHorizontal } from "lucide-react";
import { TemplateGallery } from "../components/Module/TemplateGallery";
import ModuleImageText from "../components/Module/ModuleImageText";

type ImageVariant = "left-image" | "right-image";

interface ContentItem {
  id_content: number;
  text: string;
  image: File | null;
  variant: ImageVariant;
}

export default function Module() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("TÍTULO");
  const [synopsis, setSynopsis] = useState("");
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [step, setStep] = useState(1);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  const [ageGroups, setAgeGroups] = useState({
    "até 3 anos": false,
    "4 a 6 anos": false,
    "7 a 12 anos": false,
    "13 a 17 anos": false,
  });

  const [contents, setContents] = useState<ContentItem[]>([
    { id_content: Date.now(), text: "", image: null, variant: "left-image" },
  ]);

  const handleAddContent = () => {
    setContents((prev) => [
      ...prev,
      { id_content: Date.now(), text: "", image: null, variant: "left-image" },
    ]);
  };

  const handleRemoveContent = (id_content: number) => {
    const updatedContents = contents.filter(
      (content) => content.id_content !== id_content
    );
    setContents(updatedContents);
  };

  const handleSave = () => {
    const moduleWithContents = {
      id_module: null,
      title,
      sinopsys: synopsis,
      thumbnail: thumbnail || null,
      creation_date: new Date().toISOString(),
      views: 0,
      age_group: ageGroups,
      user_id: 1,
      contents,
    };

    console.log(moduleWithContents);
    alert("Módulo salvo! Veja o console para detalhes.");
  };

  const handleVoltar = () => {
    if (step === 2) {
      setStep(1);
    } else {
      navigate("/contents");
    }
  };

  const handleTemplateSelect = (templateId: string, variantId?: string) => {
    const variant: ImageVariant = (variantId as ImageVariant) || "left-image";

    if (templateId === "image-text-lr") {
      setContents((prev) => [
        ...prev,
        {
          id_content: Date.now(),
          text: "Adicione seu texto aqui...",
          image: null, // user will upload via ModuleImageText
          variant,
        },
      ]);
    } else if (templateId.includes("text")) {
      setContents((prev) => [
        ...prev,
        {
          id_content: Date.now(),
          text:
            templateId === "text-heading"
              ? "# Digite seu título aqui\n\nDigite seu texto aqui..."
              : "Digite seu texto aqui...",
          image: null,
          variant: "left-image",
        },
      ]);
    } else {
      setContents((prev) => [
        ...prev,
        {
          id_content: Date.now(),
          text: "Digite seu texto aqui...",
          image: null,
          variant: "left-image",
        },
      ]);
    }

    // optional: close gallery after choosing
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

        {contents.map((content, index) => (
          <div
            key={content.id_content}
            style={{ position: "relative", marginBottom: "16px" }}
          >
            <ModuleImageText
              text={content.text}
              image={content.image}
              variant={content.variant}
              setText={(newText) => {
                const updated = [...contents];
                updated[index] = { ...updated[index], text: newText };
                setContents(updated);
              }}
              setImage={(file) => {
                const updated = [...contents];
                updated[index] = { ...updated[index], image: file };
                setContents(updated);
              }}
              setVariant={(v) => {
                const updated = [...contents];
                updated[index] = { ...updated[index], variant: v };
                setContents(updated);
              }}
            />
            <button
              className="remove-btn"
              style={{ position: "absolute", top: 5, right: 5 }}
              onClick={() => handleRemoveContent(content.id_content)}
            >
              ✕
            </button>
          </div>
        ))}

        <IconButton className="plus-btn" onClick={handleAddContent}>
          <PlusIcon color="#76BCD7" width="3rem" height="3rem" />
        </IconButton>

        <button
          className="save-btn"
          onClick={() => setIsGalleryOpen(true)}
          title="Galeria de Templates"
        >
          <MoreHorizontal className="w-5 h-5" />
        </button>

        <button className="save-btn" onClick={handleSave}>
          Salvar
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
