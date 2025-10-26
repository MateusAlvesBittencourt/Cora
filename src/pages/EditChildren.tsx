import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/EditChildren.css";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";
import SaveSuccessModal from "../components/SaveSuccessModal";
import DownCoraLogoIcon from "../icons/DownCoraLogoIcon";
import Cora from "../assets/Cora.png";
import FatCircleIcon from "../icons/FatCircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import ArrowIcon from "../icons/ArrowIcon";

interface Child {
  name: string;
  birthday: string;
}

const EditChildren: React.FC = () => {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  // Estado que guarda todos os "filhos"
  const [children, setChildren] = useState<Child[]>([
    { name: "", birthday: "" }, // Começa com um bloco vazio
  ]);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const [errors, setErrors] = useState<string[]>([]);
  const [errorsYear, setErrorsYear] = useState<string[]>([]);
  const [hasTriedSave, setHasTriedSave] = useState(false);

  const handleVoltar = () => {
    if (step === 2) {
      setStep(1);
    } else {
      navigate("/account");
    }
  };

  // Atualiza o nome ou data de um filho específico
  const handleChange = (index: number, field: keyof Child, value: string) => {
    const updated = [...children];
    updated[index][field] = value;
    setChildren(updated);
  };

  // Adiciona um novo "filho" zerado
  const handleAddChild = () => {
    setChildren([...children, { name: "", birthday: "" }]);
  };

  const handleDeleteChild = (index: number) => {
    setDeleteIndex(index);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (deleteIndex !== null) {
      const updated = children.filter((_, i) => i !== deleteIndex);
      setChildren(updated);
    }
    setShowDeleteModal(false);
    setDeleteIndex(null);
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteIndex(null);
  };

  const handleSave = () => {
    setHasTriedSave(true);

    const newErrors = children.map((child) =>{
      return child.name.trim() === "" ? "Nome é obrigatório" : ""
    });

    const newErrorsYear = children.map((child) =>{
      if(!child.birthday){
        return "Data de nascimento é obrigatória"
      } else{
          const year = parseInt(child.birthday.split("-") [0]);
          if(year < 2000){
            return "Data de nascimento inválida";
          } else{
            return "";
          }
      }
    });
    
    setErrors(newErrors);
    setErrorsYear(newErrorsYear);

    const hasError = newErrors.some((error) => error !== "") || newErrorsYear.some((error) => error !== "");
    if (hasError) return;

    console.log(children);
    setShowSaveModal(true);
  };

  return (
    <div className="editChildren-container">
      <div className="background-elements">
        <FatCircleIcon className="fatCircleIcon" />
        <DownCoraLogoIcon className="coraLogoIcon" />
        <RedHeartIcon className="redHeartIcon" />
        <img src={Cora} alt="Cora" className="coraImg" />
      </div>

      <div className="top-bar">
        <button onClick={handleVoltar} className="back-button">
          <div className="Arrow-icon">
            <ArrowIcon color="#ED67A3" />
          </div>
          Voltar
        </button>
      </div>

      {children.map((child, index) => (
        <div className="contents" key={index}>
          <h2>{child.name || "Novo Filho"}</h2>
          <button onClick={() => handleDeleteChild(index)}>x</button>

          <div className="form-group">
            <label htmlFor={`name-${index}`}>
              Nome Completo <span className="required">*</span>
            </label>
            <input
              id={`name-${index}`}
              type="text"
              value={child.name}
              onChange={(e) => handleChange(index, "name", e.target.value)}
              placeholder="Insira um nome"
            />
            {errors[index] ? (
              <p className="error-message">{errors[index]}</p>
            ) : (
              <p className="error-message" style={{ visibility: "hidden" }}>
                placeholder
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor={`birthday-${index}`}>Data de Nascimento</label>
            <input
              id={`birthday-${index}`}
              type="date"
              value={child.birthday}
              onChange={(e) => handleChange(index, "birthday", e.target.value)}
            />
            {errorsYear[index] ? (
              <p className="error-message">{errorsYear[index]}</p>
            ) : (
              <p className="error-message" style={{ visibility: "hidden" }}>
                placeholder
              </p>
            )}
            
          </div>
        </div>
      ))}

      <div className="buttons">
        <button onClick={handleAddChild}>+</button>
        <button
          onClick={() => {
            handleSave();
          }}
        >
          Salvar
        </button>

        <ConfirmDeleteModal
          isOpen={showDeleteModal}
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
          childName={
            deleteIndex !== null
              ? children[deleteIndex].name || "este filho"
              : "este filho"
          }
          className="confirm-delete"
        />

        <SaveSuccessModal
          isOpen={showSaveModal}
          onClose={() => setShowSaveModal(false)}
        />
      </div>
    </div>
  );
};

export default EditChildren;
