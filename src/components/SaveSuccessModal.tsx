import React from "react";
import ReactDOM from "react-dom";
import "../styles/SaveSuccessModal.css";

interface SaveSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SaveSuccessModal: React.FC<SaveSuccessModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Dados salvos com sucesso!</h3>
        <button className="ok-button" onClick={onClose}>
          OK
        </button>
      </div>
    </div>,
    document.body // <-- isola o modal fora da hierarquia principal
  );
};

export default SaveSuccessModal;
