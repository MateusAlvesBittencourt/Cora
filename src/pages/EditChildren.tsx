import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Cora from "../assets/Cora.png";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";
import SaveSuccessModal from "../components/SaveSuccessModal";
import ArrowIcon from "../icons/ArrowIcon";
import DownCoraLogoIcon from "../icons/DownCoraLogoIcon";
import FatCircleIcon from "../icons/FatCircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import userService from "../services/userService";
import "../styles/EditChildren.css";
import type { ChildDto } from "../types/user";

interface Child {
  child_id?: string;
  name: string;
  birthday: string;
}

const normalizeBirthDate = (value: unknown): string => {
  if (!value) return "";

  if (typeof value === "string") {
    return value.split("T")[0];
  }

  if (value instanceof Date) {
    return value.toISOString().split("T")[0];
  }

  try {
    const date = new Date(value as string);
    if (!isNaN(date.getTime())) {
      return date.toISOString().split("T")[0];
    }
  } catch {
  }

  return "";
};

const EditChildren: React.FC = () => {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  const [children, setChildren] = useState<Child[]>([
    { name: "", birthday: "" },
  ]);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const [errors, setErrors] = useState<string[]>([]);
  const [errorsYear, setErrorsYear] = useState<string[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
    } else {
      navigate("/account");
    }
  };

  const handleChange = (index: number, field: keyof Child, value: string) => {
    const updated = [...children];
    updated[index][field] = value;
    setChildren(updated);
  };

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

  useEffect(() => {
    const loadChildren = async () => {
      try {
        const user = await userService.getCurrentUser();

        const childrenFromApi: Child[] = (user.children || []).map(
          (child: ChildDto) => ({
            child_id: child.child_id,
            name: child.name,
            birthday: normalizeBirthDate(child.birth_date),
          })
        );

        if (childrenFromApi.length > 0) {
          setChildren(childrenFromApi);
        } else {
          setChildren([{ name: "", birthday: "" }]);
        }
      } catch (error) {
        console.error("Erro ao carregar filhos:", error);
      }
    };

    loadChildren();
  }, []);

  const handleSave = async () => {
    setApiError(null);

    const newErrors = children.map((child) => {
      return child.name.trim() === "" ? "Nome é obrigatório" : "";
    });

    const newErrorsYear = children.map((child) => {
      if (!child.birthday) return "Data de nascimento é obrigatória";

      const birthDate = new Date(child.birthday);
      const today = new Date();

      if (isNaN(birthDate.getTime())) return "Data inválida";
      if (birthDate > today) return "Data não pode ser no futuro";

      return "";
    });

    setErrors(newErrors);
    setErrorsYear(newErrorsYear);

    const hasError =
      newErrors.some((error) => error !== "") ||
      newErrorsYear.some((error) => error !== "");
    if (hasError) return;

    const computeAgeGroup = (birth: string): string => {
      const today = new Date();
      const birthDate = new Date(birth);
      const age =
        today.getFullYear() -
        birthDate.getFullYear() -
        (today < new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate()) ? 1 : 0);

      if (age <= 3) return "até 3 anos";
      if (age <= 6) return "4 a 6 anos";
      if (age <= 12) return "7 a 12 anos";
      if (age <= 17) return "13 a 17 anos";
      return "13 a 17 anos";
    };

    const payloadChildren = children.map((child) => {
      const payload: any = {
        name: child.name.trim(),
        birth_date: child.birthday, 
        age_group: computeAgeGroup(child.birthday),
      };
      if (child.child_id) payload.child_id = child.child_id;
      return payload;
    });

    setIsSaving(true);

    try {
      const updated = await userService.updateChildren(payloadChildren);

      const mappedChildren: Child[] = updated.map((child) => ({
        child_id: child.child_id,
        name: child.name,
        birthday: normalizeBirthDate(child.birth_date),
        age_group: child.age_group,
      }));

      setChildren(mappedChildren);
      setShowSaveModal(true);

      setTimeout(() => {
        navigate("/account");
      }, 1500);

    } catch (error: unknown) {
      console.error("Erro ao salvar filhos:", error);
      const message =
        error instanceof Error
          ? error.message
          : "Erro ao salvar alterações. Tente novamente.";
      setApiError(message);
    } finally {
      setIsSaving(false);
    }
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
        <button onClick={handleBack} className="back-button">
          <div className="Arrow-icon">
            <ArrowIcon color="#ED67A3" />
          </div>
          Voltar
        </button>
      </div>

      {children.map((child, index) => (
        <div className="contents" key={child.child_id || index}>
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
              onChange={(e) =>
                handleChange(index, "birthday", e.target.value)
              }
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
          onClick={handleSave}
          disabled={isSaving}
          className={isSaving ? "saving" : ""}
        >
          {isSaving ? "Salvando..." : "Salvar"}
        </button>

        {apiError && (
          <p className="error-message api-error">{apiError}</p>
        )}

        <ConfirmDeleteModal
          isOpen={showDeleteModal}
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
          childName={
            deleteIndex !== null
              ? children[deleteIndex]?.name || "este filho"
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
