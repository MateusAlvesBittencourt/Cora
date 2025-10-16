import React from "react";
import ReactDOM from "react-dom";
import "../styles/ConfirmDeleteModal.css";

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  childName: string;
  className?: string;
}

const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
  childName
}) => {
  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Tem certeza que deseja excluir {childName}?</h3>
        <div className="modal-buttons">
          <button className="confirm" onClick={onConfirm}>
            Confirmar
          </button>
          <button className="cancel" onClick={onCancel}>
            Cancelar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmDeleteModal;
