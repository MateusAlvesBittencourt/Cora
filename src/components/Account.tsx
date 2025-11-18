import React, { useState, useEffect } from "react";
import styles from "../styles/Account.module.css";
import { useNavigate } from "react-router-dom";
import userService from "../services/userService";
import authService from "../services/authService";
import coraImg from "../assets/Cora.png";
import coraTitle from "../assets/coraTitle.png";
import CircleIcon from "../icons/CircleIcon";
import FatCircleIcon from "../icons/FatCircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import EditIcon from "../icons/EditIcon";
import DeleteIcon from "../icons/DeleteIcon";
import LogoutIcon from "../icons/LogoutIcon";
import { CameraAlt, Person } from "@mui/icons-material";

interface FormData {
  name: string;
  phone: string;
  email: string;
  avatarUrl: string;
}

interface FormErrors {
  [key: string]: string;
}

const Account: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormData>({
    name: "",
    phone: "",
    email: "",
    avatarUrl: "",
  });
  const [initialForm, setInitialForm] = useState<FormData>(form);
  const [errors, setErrors] = useState<FormErrors>({});
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const PHONE_MAX_LENGTH = 13;
  const EMAIL_MAX_LENGTH = 100;
  const NAME_MAX_LENGTH = 50;

  const formatPhone = (digits: string) => {
    if (!digits) return "";
    const d = digits.replace(/\D/g, "").slice(0, PHONE_MAX_LENGTH);
    const area = d.slice(0, 2);
    const rest = d.slice(2);
    if (!rest) return `(${area}`;
    if (rest.length <= 5) {
      return `(${area}) ${rest}`;
    }
    const part1 = rest.slice(0, 5);
    const part2 = rest.slice(5, 9);
    return `(${area}) ${part1}${part2 ? `-${part2}` : ""}`;
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        const data = await userService.getProfile();

        if (data) {
          const formData = {
            name: data?.name || data?.userName || "",
            phone: data?.phone || data?.telephone || "",
            email: data?.email || "",
            avatarUrl: data?.avatarUrl || data?.profile_picture || "",
          };
          setForm(formData);
          setInitialForm(formData);
          if (formData.avatarUrl) {
            setPreviewUrl(formData.avatarUrl);
          }
        }
      } catch (err) {
        console.error("Erro ao obter perfil:", err);
        setErrorMsg("Erro ao carregar dados do perfil");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  /**
   * @param data form data
   * @param checkRequired
   */
  const validateForm = (data: FormData, checkRequired = true): FormErrors => {
    const newErrors: FormErrors = {};

    if (checkRequired && !data.name?.trim()) {
      newErrors.name = "Nome é obrigatório";
    } else if (data.name?.trim() && data.name.trim().length < 3) {
      newErrors.name = "Nome deve ter pelo menos 3 caracteres";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (checkRequired && !data.email?.trim()) {
      newErrors.email = "E-mail é obrigatório";
    } else if (data.email?.trim() && !emailRegex.test(data.email)) {
      newErrors.email = "E-mail inválido";
    }

    if (data.phone?.trim()) {
      const phoneRegex = /^\(?(\d{2})\)?[\s-]?(\d{4,5})[\s-]?(\d{4})$/;
      if (!phoneRegex.test(data.phone.replace(/\D/g, ""))) {
        newErrors.phone = "Telefone inválido. Use formato: (DD) 9XXXX-XXXX";
      }
    }

    return newErrors;
  };

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  useEffect(() => {
    if (errorMsg) {
      const timer = setTimeout(() => setErrorMsg(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMsg]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let newValue = value;
    if (name === "phone") {
      newValue = value.replace(/\D/g, "").slice(0, PHONE_MAX_LENGTH);
    } else if (name === "name") {
      newValue = value.slice(0, NAME_MAX_LENGTH);
    } else if (name === "email") {
      newValue = value.slice(0, EMAIL_MAX_LENGTH);
    }

    setForm((prev) => ({ ...prev, [name]: newValue }));

    try {
      const updatedForm = { ...form, [name]: newValue } as FormData;
      const fieldErrors = validateForm(updatedForm, false);
      setErrors((prev) => ({ ...prev, [name]: fieldErrors[name] || "" }));
    } catch {
      // ignore validation errors
    }
  };

  const handleFieldFocus = (fieldName: string) => {
    if (errors[fieldName]) {
      setErrors((prev) => ({ ...prev, [fieldName]: "" }));
    }
    if (errorMsg) setErrorMsg("");
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setErrorMsg("Formato de imagem inválido. Use PNG, JPG/JPEG ou WEBP.");
      const inputEl = e.target as HTMLInputElement | null;
      if (inputEl) inputEl.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async () => {
    const newErrors = validateForm(form);

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setSaving(true);
      await userService.updateProfile({
        name: form.name,
        phone: form.phone,
        email: form.email,
      });

      setInitialForm(form);
      setEditing(false);
      setSuccessMsg("Dados salvos com sucesso!");
      setErrors({});
      setErrorMsg("");
    } catch (err) {
      console.error("Erro ao salvar perfil", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Erro ao salvar dados. Tente novamente.";
      setErrorMsg(errorMessage);
      setErrors({});
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setForm(initialForm);
    setEditing(false);
    setErrors({});
    setPreviewUrl(form.avatarUrl);
  };

  const handleDeleteAccount = async () => {
    try {
      setSaving(true);
      await userService.deleteAccount();
      authService.logout();
      setShowDeleteModal(false);
      setSuccessMsg("Conta excluída com sucesso!");
      setTimeout(() => navigate("/login"), 1000);
    } catch (err) {
      console.error("Erro ao deletar conta", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Erro ao deletar conta. Tente novamente.";
      setErrorMsg(errorMessage);
      setShowDeleteModal(false);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    try {
      authService.logout();
      setShowLogoutModal(false);
      setSuccessMsg("Logout realizado com sucesso!");
      setTimeout(() => navigate("/login"), 1000);
    } catch (err) {
      console.error("Erro ao fazer logout", err);
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao sair. Tente novamente.";
      setErrorMsg(errorMessage);
      setShowLogoutModal(false);
    }
  };

  const isFormValid = () => Object.keys(validateForm(form)).length === 0;

  if (loading) {
    return (
      <div className={styles.container}>
        <div style={{ textAlign: "center", padding: "2rem", zIndex: 1 }}>
          Carregando...
        </div>
      </div>
    );
  }

  return (
    <>
      {successMsg && (
        <div className={`${styles.toast} ${styles.toastSuccess}`}>
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className={`${styles.toast} ${styles.toastError}`}>
          <span>{errorMsg}</span>
        </div>
      )}

      <div className={styles.backgroundElements}>
        <FatCircleIcon
          className={`${styles.bgCircle} ${styles.topLeft}`}
          color="#7ABBD7"
          width="30rem"
          height="30rem"
        />
        <CircleIcon
          className={`${styles.bgCircle} ${styles.topRight}`}
          color="#FDC647"
          width="25rem"
          height="25rem"
        />
        <RedHeartIcon
          className={`${styles.bgHeart} ${styles.redHeart} ${styles.bottomLeft}`}
          color="#DF3841"
          width="25rem"
          height="25rem"
        />
        <CircleGreenHeartIcon
          className={`${styles.bgCircle} ${styles.bottomRight}`}
          color="#61BC55"
          width="25rem"
          height="25rem"
        />
      </div>

      <div className={styles.container}>
        <div className={styles.leftSide}>
          <img src={coraImg} alt="Cora" className={styles.characterImg} />
          <img src={coraTitle} alt="Cora Title" className={styles.titleImg} />
        </div>

        <div className={styles.rightSide}>
          <label className={styles.avatarUpload}>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/"
              onChange={handleAvatarChange}
              hidden
              disabled={!editing}
            />
            <div className={styles.avatarCircle}>
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Avatar"
                  className={styles.avatarPreview}
                />
              ) : (
                <CameraAlt fontSize="large" />
              )}
            </div>
          </label>

          <form className={styles.form}>
            <div className={styles.formGroup}>
              <label className={styles.label}>
                Nome{editing && <span className={styles.required}>*</span>}
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleInputChange}
                onFocus={() => handleFieldFocus("name")}
                disabled={!editing}
                maxLength={NAME_MAX_LENGTH}
                className={errors.name ? styles.errorInput : ""}
                placeholder="Fulano"
              />
              {errors.name && (
                <span className={styles.error}>{errors.name}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                Telefone{editing && <span className={styles.required}>*</span>}
              </label>
              <input
                type="tel"
                name="phone"
                value={formatPhone(form.phone)}
                onChange={handleInputChange}
                onFocus={() => handleFieldFocus("phone")}
                disabled={!editing}
                className={errors.phone ? styles.errorInput : ""}
                placeholder="(51) xxxxx-xxxx"
              />
              {errors.phone && (
                <span className={styles.error}>{errors.phone}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                Email{editing && <span className={styles.required}>*</span>}
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleInputChange}
                onFocus={() => handleFieldFocus("email")}
                disabled={!editing}
                maxLength={EMAIL_MAX_LENGTH}
                className={errors.email ? styles.errorInput : ""}
                placeholder="Email"
              />
              {errors.email && (
                <span className={styles.error}>{errors.email}</span>
              )}
            </div>

            {editing && (
              <>
                <div className={styles.editFormButtons}>
                  <button
                    type="button"
                    className={styles.saveButton}
                    onClick={handleSaveProfile}
                    disabled={!isFormValid() || saving}
                  >
                    {saving ? "Salvando..." : "Salvar Alterações"}
                  </button>
                  <button
                    type="button"
                    className={styles.cancelEditButton}
                    onClick={handleCancelEdit}
                    disabled={saving}
                  >
                    Cancelar
                  </button>
                </div>
              </>
            )}
          </form>

          {!editing && (
            <div className={styles.actionsContainer}>
              <button
                className={styles.actionBtn}
                onClick={() => setEditing(true)}
                title="Editar Informações"
              >
                <div className={styles.actionBtnIcon}>
                  <EditIcon color="#5a5a5a" width="24" height="24" />
                </div>
                <span className={styles.actionBtnLabel}>
                  Editar Informações
                </span>
              </button>

              <button
                className={styles.actionBtn}
                onClick={() => navigate("/edit-children")}
                title="Editar Filhos"
              >
                <div className={styles.actionBtnIcon}>
                  <Person sx={{ color: "#5a5a5a", fontSize: 28 }} />
                </div>
                <span className={styles.actionBtnLabel}>Editar Filhos</span>
              </button>

              <button
                className={styles.actionBtn}
                onClick={() => setShowDeleteModal(true)}
                title="Excluir Conta"
              >
                <div className={styles.actionBtnIcon}>
                  <DeleteIcon color="#5a5a5a" width="24" height="24" />
                </div>
                <span className={styles.actionBtnLabel}>Excluir Conta</span>
              </button>

              <button
                className={styles.actionBtn}
                onClick={() => setShowLogoutModal(true)}
                title="Sair"
              >
                <div className={styles.actionBtnIcon}>
                  <LogoutIcon color="#5a5a5a" width="24" height="24" />
                </div>
                <span className={styles.actionBtnLabel}>Sair</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {showDeleteModal && (
        <div
          className={styles.modalOverlay}
          onClick={() => !saving && setShowDeleteModal(false)}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3>Excluir Conta</h3>
            <p>Deseja deletar sua conta?</p>
            <div className={styles.modalButtons}>
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={saving}
              >
                Cancelar
              </button>
              <button onClick={handleDeleteAccount} disabled={saving}>
                {saving ? "Deletando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showLogoutModal && (
        <div
          className={styles.modalOverlay}
          onClick={() => setShowLogoutModal(false)}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3>Sair do Aplicativo</h3>
            <p>Deseja sair do aplicativo?</p>
            <div className={styles.modalButtons}>
              <button onClick={() => setShowLogoutModal(false)}>
                Cancelar
              </button>
              <button onClick={handleLogout}>Confirmar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Account;
