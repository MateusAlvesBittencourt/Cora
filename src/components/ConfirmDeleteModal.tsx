import React from "react";
import ReactDOM from "react-dom";
import "../styles/ConfirmDeleteModal.css";
import { colors } from "@mui/material";

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  className?: string;
  title?: string;
  childName?:string;
  buttonColorConfirm?: string;
  buttonColorCancel?: string;
  buttonBorderCancel?:string;
  buttonFontColorCancel?:string;
}

const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
  title,
  childName,
  buttonColorConfirm,
  buttonColorCancel,
  buttonBorderCancel,
  buttonFontColorCancel
}) => {
  if (!isOpen) return null;

  const menssage = childName
    ? `Certeza que deseja excluir ${childName}?` : title

  return ReactDOM.createPortal(
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>{menssage}</h3>
        <div className="modal-buttons">
          <button className="confirm" 
            onClick={onConfirm}
            style={{backgroundColor: buttonColorConfirm}}
            >
              Confirmar
          </button>
          <button className="cancel" 
            onClick={onCancel}
            style={{backgroundColor: buttonColorCancel, border: buttonBorderCancel, color: buttonFontColorCancel}}
            >
              Cancelar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmDeleteModal;
