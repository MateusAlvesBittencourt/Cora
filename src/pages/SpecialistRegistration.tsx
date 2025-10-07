import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../styles/SpecialistRegistration.module.css";
import { CameraAlt, Visibility, VisibilityOff } from "@mui/icons-material";

import CoraGroupImage from "../assets/CoraGroup.png";
import FatCircleIcon from "../icons/FatCircleIcon";
import CircleIcon from "../icons/CircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import SpecialistService from "../services/SpecialistService";

const SpecialistRegistration: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    especialidade: "",
    numeroConselho: "",
    senha: "",
    confirmarSenha: "",
    biografia: "",
    foto: null as File | null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const profilePictureName = formData.foto?.name ?? '';

  function resetForm() {
    setFormData({
      nome: "",
      email: "",
      especialidade: "",
      numeroConselho: "",
      senha: "",
      confirmarSenha: "",
      biografia: "",
      foto: null,
    });
    setErrors({});
    setShowPassword(false);
    setShowConfirmPassword(false);
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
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
        setErrors((prev) => ({ ...prev, confirmarSenha: "As senhas não coincidem" }));
      } else {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.confirmarSenha;
          return newErrors;
        });
      }

      if (name === "senha") {
        if (value.length > 0 && value.length < 6) {
          setErrors((prev) => ({ ...prev, senha: "Senha deve ter pelo menos 6 caracteres" }));
        } else {
          setErrors((prev) => {
            const newErrors = { ...prev };
            delete newErrors.senha;
            return newErrors;
          });
        }
      }
    }
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files?.[0]) {
      setFormData((prev) => ({ ...prev, foto: e.target.files![0] }));
    }
  }

  function validate() {
    const v: Record<string, string> = {};
    if (!formData.nome.trim()) v.nome = "Nome é obrigatório";
    if (!formData.email.trim()) v.email = "Email é obrigatório";
    if (!formData.especialidade.trim()) v.especialidade = "Especialidade é obrigatória";
    if (!formData.numeroConselho.trim()) v.numeroConselho = "Número do conselho é obrigatório";
    if (!formData.senha) v.senha = "Senha é obrigatória";
    if (formData.senha && formData.senha.length < 6)
      v.senha = "Senha deve ter pelo menos 6 caracteres";
    if (formData.senha !== formData.confirmarSenha)
      v.confirmarSenha = "As senhas não coincidem";
    if (!formData.biografia.trim()) v.biografia = "Biografia é obrigatória";
    return v;
  }

  // async function handleSubmit(e?: React.FormEvent) {
  //   console.log(formData);
  //   if (e) e.preventDefault();
  //   const v = validate();
  //   if (Object.keys(v).length) {
  //     setErrors(v);
  //     return;
  //   }

  //   try {
  //     await createSpecialist({
  //       name: formData.nome,
  //       email: formData.email,
  //       password: formData.senha,
  //       user_type: "specialist",
  //       profile_picture: profilePictureName,
  //       specialist_profile: {
  //         specialty: formData.especialidade,
  //         description: formData.biografia,
  //         council_number: formData.numeroConselho,
  //       },
  //     });
  //     console.log("Submitting specialist:", formData);
  //     resetForm();
  //     setSuccess(true);
  //     setTimeout(() => navigate("/contents"), 1500);
  //   } catch (error) {
  //     console.error("Erro ao cadastrar especialista", error);
  //     setErrors({ geral: "Falha ao cadastrar especialista" });
  //   }
  // }

  async function handleSubmit(e?: React.FormEvent) {
  if (e) e.preventDefault();

  console.log(" Dados do formulário:", formData);

  const validationErrors = validate();
  if (Object.keys(validationErrors).length > 0) {
    setErrors(validationErrors);
    return;
  }

  try {
    const payload = {
      name: formData.nome,
      email: formData.email,
      password: formData.senha,
      user_type: "specialist" as const,
      profile_picture: profilePictureName,
      specialist_profile: {
        specialty: formData.especialidade,
        description: formData.biografia,
        council_number: formData.numeroConselho,
      },
    };

    console.log("🚀 Enviando especialista para API:", payload);

    await SpecialistService.createSpecialist(payload);

    console.log("Especialista cadastrado com sucesso!");
    resetForm();
    setSuccess(true);

    setTimeout(() => navigate("/contents"), 1500);
  } catch (error: unknown) {
    console.error("Erro ao cadastrar especialista:", error);

    setErrors({
      geral:
        error instanceof Error
          ? error.message
          : "Falha ao cadastrar especialista",
    });
  }
}

  const isFormValid = () => Object.keys(validate()).length === 0;

  return (
    <>
      <div className={styles.container}>
        <FatCircleIcon className={styles.topLeftIcon} />
        <CircleIcon className={styles.topRightIcon} />
        <RedHeartIcon className={styles.bottomLeftIcon} />
        <CircleGreenHeartIcon className={styles.bottomRightIcon} />

        <div className={styles.leftSide}>
          <img src={CoraGroupImage} alt="Crianças" className={styles.groupImg} />
        </div>

        <div className={styles.rightSide}>
          <h1 className={styles.title}>Cadastro de especialista</h1>

          <label className={styles.avatarUpload}>
            <input type="file" accept="image/*" onChange={handleFile} hidden />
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
                <h3>Cadastrar especialista</h3>
                <p>Especialista cadastrado com sucesso!</p>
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
            {[
              { name: "nome", label: "Nome completo", type: "text", placeholder: "Nome completo" },
              { name: "email", label: "Email", type: "email", placeholder: "Email" },
              { name: "especialidade", label: "Especialidade", type: "text", placeholder: "Especialidade" },
              { name: "numeroConselho", label: "Número do Conselho", type: "text", placeholder: "Número do Conselho" },
            ].map((f) => (
              <div key={f.name} className={styles.formGroup}>
                <label className={styles.label}>
                  {f.label}<span className={styles.required}>*</span>
                </label>
                <input
                  name={f.name}
                  type={f.type}
                  value={(formData as never)[f.name]}
                  onChange={handleChange}
                  className={errors[f.name] ? styles.errorInput : ""}
                  placeholder={f.placeholder}
                />
                {errors[f.name] && <span className={styles.error}>{errors[f.name]}</span>}
              </div>
            ))}

            <div className={styles.formGroup}>
              <label className={styles.label}>
                Senha<span className={styles.required}>*</span>
              </label>
              <div className={styles.passwordContainer}>
                <input
                  type={showPassword ? "text" : "password"}
                  name="senha"
                  value={formData.senha}
                  onChange={handleChange}
                  className={errors.senha ? styles.errorInput : ""}
                  placeholder="Senha"
                />
                <button
                  type="button"
                  className={styles.eyeButton}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </button>
              </div>
              {errors.senha && <span className={styles.error}>{errors.senha}</span>}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                Confirmar senha<span className={styles.required}>*</span>
              </label>
              <div className={styles.passwordContainer}>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmarSenha"
                  value={formData.confirmarSenha}
                  onChange={handleChange}
                  className={errors.confirmarSenha ? styles.errorInput : ""}
                  placeholder="Confirmar senha"
                />
                <button
                  type="button"
                  className={styles.eyeButton}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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
              />
              {errors.biografia && (
                <span className={styles.error}>{errors.biografia}</span>
              )}
            </div>

            <button
              type="submit"
              className={`${styles.confirmButton} ${!isFormValid() ? styles.disabledButton : ""}`}
              disabled={!isFormValid()}
            >
              Confirmar
            </button>
          </form>
        </div>

        {showConfirmModal && (
          <div className={styles.modalOverlay}>
            <div className={styles.modal}>
              <h3>Cadastrar especialista</h3>
              <p>Tem certeza que deseja cadastrar um novo especialista?</p>
              <div className={styles.modalButtons}>
                <button onClick={() => setShowConfirmModal(false)}>Não</button>
                <button
                  onClick={() => {
                    setShowConfirmModal(false);
                    handleSubmit();
                  }}
                >
                  Sim
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default SpecialistRegistration;
