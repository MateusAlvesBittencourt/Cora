import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styles from "../styles/SpecialistEdit.module.css";
import { CameraAlt, Visibility, VisibilityOff } from "@mui/icons-material";

import CoraGroupImage from "../assets/CoraGroup.png";
import FatCircleIcon from "../icons/FatCircleIcon";
import CircleIcon from "../icons/CircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import { AdminNavbar } from "../components/Navbar/AdminNavbar";
import SpecialistService from "../services/SpecialistService";

interface SpecialistData {
  id: string;
  name: string;
  email: string;
  specialty: string;
  council_number: string;
  description: string;
  profile_picture?: string;
}

interface FormData {
  nome: string;
  email: string;
  especialidade: string;
  numeroConselho: string;
  senha: string;
  confirmarSenha: string;
  biografia: string;
  foto: File | null;
}

interface FormErrors {
  [key: string]: string;
}

const SpecialistEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [formData, setFormData] = useState<FormData>({
    nome: "",
    email: "",
    especialidade: "",
    numeroConselho: "",
    senha: "",
    confirmarSenha: "",
    biografia: "",
    foto: null,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [success, setSuccess] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadSpecialistData = useCallback(async () => {
    if (!id) {
      setErrors({ geral: "ID do especialista não encontrado" });
      setLoading(false);
      return;
    }

    try {
      const specialistData: SpecialistData =
        await SpecialistService.getSpecialistById(id);

      setFormData({
        nome: specialistData.name || "",
        email: specialistData.email || "",
        especialidade: specialistData.specialty || "",
        numeroConselho: specialistData.council_number || "",
        senha: "",
        confirmarSenha: "",
        biografia: specialistData.description || "",
        foto: null,
      });
    } catch (error) {
      console.error("Erro ao carregar dados do especialista:", error);
      setErrors({
        geral: "Erro ao carregar dados do especialista. Tente novamente.",
      });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadSpecialistData();
  }, [loadSpecialistData]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }

    if (name === "senha" || name === "confirmarSenha") {
      const senhaAtual = name === "senha" ? value : formData.senha;
      const confirmaAtual =
        name === "confirmarSenha" ? value : formData.confirmarSenha;

      if (senhaAtual && confirmaAtual && senhaAtual !== confirmaAtual) {
        setErrors((prev) => ({
          ...prev,
          confirmarSenha: "As senhas não coincidem",
        }));
      } else if (errors.confirmarSenha) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.confirmarSenha;
          return newErrors;
        });
      }

      if (name === "senha" && value.length > 0 && value.length < 6) {
        setErrors((prev) => ({
          ...prev,
          senha: "Senha deve ter pelo menos 6 caracteres",
        }));
      } else if (name === "senha" && errors.senha) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.senha;
          return newErrors;
        });
      }
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFormData((prev) => ({ ...prev, foto: e.target.files![0] }));
    }
  };

  const validate = useCallback((): FormErrors => {
    const validationErrors: FormErrors = {};

    if (!formData.nome.trim()) validationErrors.nome = "Nome é obrigatório";
    if (!formData.email.trim()) validationErrors.email = "Email é obrigatório";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      validationErrors.email = "Email inválido";

    if (!formData.especialidade.trim())
      validationErrors.especialidade = "Especialidade é obrigatória";
    if (!formData.numeroConselho.trim())
      validationErrors.numeroConselho = "Número do conselho é obrigatório";

    if (formData.senha && formData.senha.length < 6) {
      validationErrors.senha = "Senha deve ter pelo menos 6 caracteres";
    }

    if (formData.senha !== formData.confirmarSenha) {
      validationErrors.confirmarSenha = "As senhas não coincidem";
    }

    if (!formData.biografia.trim())
      validationErrors.biografia = "Biografia é obrigatória";
    else if (formData.biografia.length < 10)
      validationErrors.biografia =
        "Biografia deve ter pelo menos 10 caracteres";

    return validationErrors;
  }, [formData]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: formData.nome.trim(),
        email: formData.email.trim(),
        specialty: formData.especialidade.trim(),
        description: formData.biografia.trim(),
        council_number: formData.numeroConselho.trim(),
        ...(formData.senha && { password: formData.senha }),
      };

      if (id) {
        await SpecialistService.updateSpecialist(id, payload);
        setSuccess(true);
        setTimeout(() => navigate("/specialist"), 2000);
      }
    } catch (error: unknown) {
      console.error("Erro ao atualizar especialista:", error);
      setErrors({
        geral:
          error instanceof Error
            ? error.message
            : "Falha ao atualizar especialista. Tente novamente.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;

    setIsSubmitting(true);
    try {
      await SpecialistService.deleteSpecialist(id);
      navigate("/especialistas");
    } catch (error: unknown) {
      console.error("Erro ao excluir especialista:", error);
      setErrors({
        geral:
          error instanceof Error
            ? error.message
            : "Falha ao excluir especialista. Tente novamente.",
      });
    } finally {
      setIsSubmitting(false);
      setShowDeleteModal(false);
    }
  };

  const isFormValid = () => Object.keys(validate()).length === 0;

  if (loading) {
    return (
      <div className={styles.container}>
        <AdminNavbar />
        <div className={styles.loading}>
          Carregando dados do especialista...
        </div>
      </div>
    );
  }

  return (
    <>
      <AdminNavbar />
      <div className={styles.container}>
        <FatCircleIcon className={styles.topLeftIcon} />
        <CircleIcon className={styles.topRightIcon} />
        <RedHeartIcon className={styles.bottomLeftIcon} />
        <CircleGreenHeartIcon className={styles.bottomRightIcon} />

        <div className={styles.leftSide}>
          <img
            src={CoraGroupImage}
            alt="Crianças"
            className={styles.groupImg}
          />
        </div>

        <div className={styles.rightSide}>
          <h1 className={styles.title}>Edição de especialista</h1>

          <label className={styles.avatarUpload}>
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              hidden
              disabled={isSubmitting}
            />
            <div className={styles.avatarCircle}>
              {formData.foto ? (
                <img
                  src={URL.createObjectURL(formData.foto)}
                  alt="preview"
                  className={styles.avatarPreview}
                />
              ) : (
                <CameraAlt fontSize="large" />
              )}
            </div>
          </label>

          {success && (
            <div className={styles.successModal}>
              <div className={styles.modalContent}>
                <h3>Edição concluída</h3>
                <p>Especialista atualizado com sucesso!</p>
                <button onClick={() => setSuccess(false)}>Ok</button>
              </div>
            </div>
          )}

          <form
            className={styles.form}
            onSubmit={(e) => {
              e.preventDefault();
              setShowConfirmModal(true);
            }}
          >
            {errors.geral && (
              <span className={styles.error} style={{ textAlign: "center" }}>
                {errors.geral}
              </span>
            )}

            <div className={styles.formGroup}>
              <label className={styles.label}>
                Nome completo<span className={styles.required}>*</span>
              </label>
              <input
                name="nome"
                type="text"
                value={formData.nome}
                onChange={handleChange}
                className={errors.nome ? styles.errorInput : ""}
                placeholder="Nome completo"
                disabled={isSubmitting}
              />
              {errors.nome && (
                <span className={styles.error}>{errors.nome}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                Email<span className={styles.required}>*</span>
              </label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className={errors.email ? styles.errorInput : ""}
                placeholder="Email"
                disabled={isSubmitting}
              />
              {errors.email && (
                <span className={styles.error}>{errors.email}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                Especialidade<span className={styles.required}>*</span>
              </label>
              <input
                name="especialidade"
                type="text"
                value={formData.especialidade}
                onChange={handleChange}
                className={errors.especialidade ? styles.errorInput : ""}
                placeholder="Especialidade"
                disabled={isSubmitting}
              />
              {errors.especialidade && (
                <span className={styles.error}>{errors.especialidade}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                Número do Conselho<span className={styles.required}>*</span>
              </label>
              <input
                name="numeroConselho"
                type="text"
                value={formData.numeroConselho}
                onChange={handleChange}
                className={errors.numeroConselho ? styles.errorInput : ""}
                placeholder="Número do Conselho"
                disabled={isSubmitting}
              />
              {errors.numeroConselho && (
                <span className={styles.error}>{errors.numeroConselho}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Senha</label>
              <div className={styles.passwordContainer}>
                <input
                  type={showPassword ? "text" : "password"}
                  name="senha"
                  value={formData.senha}
                  onChange={handleChange}
                  className={errors.senha ? styles.errorInput : ""}
                  placeholder="Senha"
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className={styles.eyeButton}
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isSubmitting}
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </button>
              </div>
              {errors.senha && (
                <span className={styles.error}>{errors.senha}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Confirmar senha</label>
              <div className={styles.passwordContainer}>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmarSenha"
                  value={formData.confirmarSenha}
                  onChange={handleChange}
                  className={errors.confirmarSenha ? styles.errorInput : ""}
                  placeholder="Confirmar senha"
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className={styles.eyeButton}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={isSubmitting}
                >
                  {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                </button>
              </div>
              {errors.confirmarSenha && (
                <span className={styles.error}>{errors.confirmarSenha}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                Biografia<span className={styles.required}>*</span>
              </label>
              <textarea
                name="biografia"
                value={formData.biografia}
                onChange={handleChange}
                className={errors.biografia ? styles.errorInput : ""}
                placeholder="Biografia"
                disabled={isSubmitting}
                rows={4}
              />
              {errors.biografia && (
                <span className={styles.error}>{errors.biografia}</span>
              )}
            </div>

            <div className={styles.formButtons}>
              <button
                type="button"
                className={styles.excluirButton}
                onClick={() => setShowDeleteModal(true)}
                disabled={isSubmitting}
              >
                Excluir
              </button>
              <button
                type="submit"
                className={`${styles.salvarButton} ${
                  !isFormValid() || isSubmitting ? styles.disabledButton : ""
                }`}
                disabled={!isFormValid() || isSubmitting}
              >
                {isSubmitting ? "Salvando..." : "Salvar"}
              </button>
            </div>
          </form>

          {showConfirmModal && (
            <div className={styles.modalOverlay}>
              <div className={styles.modal}>
                <h3>Edição de especialista</h3>
                <p>Tem certeza que deseja salvar as alterações?</p>
                <div className={styles.modalButtons}>
                  <button
                    onClick={() => setShowConfirmModal(false)}
                    disabled={isSubmitting}
                  >
                    Não
                  </button>
                  <button
                    onClick={() => {
                      setShowConfirmModal(false);
                      handleSubmit();
                    }}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Salvando..." : "Sim"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {showDeleteModal && (
            <div className={styles.modalOverlay}>
              <div className={styles.modal}>
                <h3>Excluir especialista</h3>
                <p>Tem certeza que deseja excluir este especialista?</p>
                <div className={styles.modalButtons}>
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    disabled={isSubmitting}
                  >
                    Não
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={isSubmitting}
                    className={styles.deleteConfirmButton}
                  >
                    {isSubmitting ? "Excluindo..." : "Sim"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default SpecialistEdit;
