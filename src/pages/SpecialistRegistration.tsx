import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../styles/SpecialistRegistration.module.css";
import { CameraAlt } from "@mui/icons-material";
import { Navbar } from "../components/Navbar/Navbar";

import CoraGroupImage from "../assets/CoraGroup.png";
import FatCircleIcon from "../icons/FatCircleIcon";
import CircleIcon from "../icons/CircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";

const SpecialistRegistration: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    especialidade: "",
    numeroRegistro: "",
    numeroConselho: "",
    senha: "",
    confirmarSenha: "",
    biografia: "",
    foto: null as File | null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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
    if (!formData.numeroRegistro.trim()) v.numeroRegistro = "Número de registro é obrigatório";
    if (!formData.numeroConselho.trim()) v.numeroConselho = "Número do conselho é obrigatório";
    if (!formData.senha) v.senha = "Senha é obrigatória";
    if (formData.senha !== formData.confirmarSenha)
      v.confirmarSenha = "As senhas não coincidem";
    if (!formData.biografia.trim()) v.biografia = "Biografia é obrigatória";
    return v;
  }

  function handleSubmit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const v = validate();
    if (Object.keys(v).length) {
      setErrors(v);
      return;
    }
    setErrors({});
    setSuccess(true);
    setTimeout(() => navigate("/contents"), 1500);
  }

  return (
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
            { name: "numeroRegistro", label: "Número de Registro", type: "text", placeholder: "Número de Registro" },
            { name: "numeroConselho", label: "Número do Conselho", type: "text", placeholder: "Número do Conselho" },
          ].map((f) => (
            <div key={f.name} className={styles.formGroup}>
              <label className={styles.label}>
                {f.label}<span className={styles.required}>*</span>
              </label>
              <input
                name={f.name}
                type={f.type}
                value={(formData as any)[f.name]}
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
            <input
              type="password"
              name="senha"
              value={formData.senha}
              onChange={handleChange}
              className={errors.senha ? styles.errorInput : ""}
              placeholder="Senha"
            />
            {errors.senha && <span className={styles.error}>{errors.senha}</span>}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>
              Confirmar senha<span className={styles.required}>*</span>
            </label>
            <input
              type="password"
              name="confirmarSenha"
              value={formData.confirmarSenha}
              onChange={handleChange}
              className={errors.confirmarSenha ? styles.errorInput : ""}
              placeholder="Confirmar senha"
            />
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

          <button type="submit" className={styles.confirmButton}>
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
              <button onClick={() => {
                setShowConfirmModal(false);
                handleSubmit();
              }}>Sim</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SpecialistRegistration;