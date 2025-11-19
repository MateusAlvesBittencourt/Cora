import { CameraAlt } from "@mui/icons-material";
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Clara from "../assets/claraProfile.png";
import Cora from "../assets/coraProfile.png";
import Lia from "../assets/liaProfile.png";
import Rafa from "../assets/rafaProfile.png";
import Vitor from "../assets/vitorProfile.png";
import "../styles/AvatarSelector.css";

type Avatar = {
  id: string;
  src: string;
  alt: string;
};

const AVATARS: Avatar[] = [
  { id: "rafa", src: Rafa, alt: "Rafa" },
  { id: "cora", src: Cora, alt: "Cora" },
  { id: "lia", src: Lia, alt: "Lia" },
  { id: "vitor", src: Vitor, alt: "Vitor" },
  { id: "clara", src: Clara, alt: "Clara" },
];

interface Props {
  onSelect?: (id: string) => void;
  initialSelected?: string;
  size?: number;
  disabled?: boolean;
}

function AvatarSelector({ onSelect, initialSelected, size = 80, disabled = false }: Props) {
  const [selected, setSelected] = useState<string | null>(
    initialSelected ?? null
  );
  const [modalOpen, setModalOpen] = useState(false);

  const handleSelect = (id: string) => {
    setSelected(id);
    if (onSelect) onSelect(id);
  };

  const openModal = () => {
    if (disabled) return;
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleKey = (e: React.KeyboardEvent, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleSelect(id);
      closeModal();
    }
  };

  // fecha modal ao pressionar Escape
  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) closeModal();
  };

  const modalContent = (
    <div
      className="avatar-modal-overlay"
      role="presentation"
      onClick={handleOverlayClick}
    >
      <div
        className="avatar-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Selecionar avatar"
      >
        <div className="avatar-modal-header">
          <h3>Selecione seu avatar</h3>
        </div>
        <hr />

        <div className="avatar-modal-grid">
          {AVATARS.map((a) => (
            <button
              key={a.id}
              type="button"
              className={`avatar-button modal-avatar ${selected === a.id ? "selected" : ""
                }`}
              onClick={() => {
                handleSelect(a.id);
                closeModal();
              }}
              onKeyDown={(e) => handleKey(e, a.id)}
              aria-pressed={selected === a.id}
              aria-label={`Selecionar avatar ${a.alt}`}
              style={{ width: 120, height: 120 }}
            >
              <img src={a.src} alt={a.alt} className="avatar-image" />
            </button>
          ))}
        </div>
        <button className="ok-button" onClick={closeModal}>
          Ok
        </button>
      </div>
    </div>
  );

  const selectedAvatar = AVATARS.find((a) => a.id === selected) ?? null;

  return (
    <div className="avatar-selector-wrapper">
      <button
        type="button"
        className={`avatar-button ${selectedAvatar ? "selected" : ""} ${disabled ? "disabled" : ""
          }`}
        onClick={openModal}
        aria-label="Abrir seleção de avatar"
        style={{ width: size, height: size }}
        disabled={disabled}
      >
        {selectedAvatar ? (
          <img
            src={selectedAvatar.src}
            alt={selectedAvatar.alt}
            className="avatar-image"
          />
        ) : (
          <div className="empty-avatar">
            <CameraAlt fontSize="large" />
          </div>
        )}
      </button>

      {/* Modal via Portal */}
      {modalOpen && createPortal(modalContent, document.body)}
    </div>
  );
}

export default AvatarSelector;
