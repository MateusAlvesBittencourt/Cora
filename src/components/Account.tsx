import { Person } from "@mui/icons-material";
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import coraImg from '../assets/Cora.png';
import coraTitle from '../assets/CoraTitle.png';
import AvatarSelectorModal from "../components/AvatarSelectorModal";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import CircleIcon from "../icons/CircleIcon";
import DeleteIcon from "../icons/DeleteIcon";
import EditIcon from "../icons/EditIcon";
import FatCircleIcon from "../icons/FatCircleIcon";
import LogoutIcon from "../icons/LogoutIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import authService from '../services/authService';
import userService from '../services/userService';
import styles from '../styles/Account.module.css';

interface FormData {
  name: string;
  email: string;
  avatarUrl: string;
}

interface FormErrors {
  [key: string]: string;
}

const S3_BUCKET = import.meta.env.VITE_S3_BUCKET as string;
const S3_REGION = import.meta.env.VITE_S3_REGION as string;

const buildObjectKey = (file: File) => {
  const ext = file.name.includes(".")
    ? file.name.substring(file.name.lastIndexOf("."))
    : "";
  const id = crypto.randomUUID();
  return `users/${id}${ext}`; 
};

const buildObjectUrl = (key: string) =>
  `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com/${encodeURIComponent(key)}`;

const uploadToS3 = async (file: File): Promise<string> => {
  const key = buildObjectKey(file);
  const url = buildObjectUrl(key);

  const res = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": file.type || "application/octet-stream",
    },
    body: file,
  });

  if (!res.ok) {
    throw new Error("Falha ao enviar arquivo para o S3");
  }

  return url;
};

const Account: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormData>({
    name: '',
    email: '',
    avatarUrl: ''
  });
  const [initialForm, setInitialForm] = useState<FormData>(form);
  const [errors, setErrors] = useState<FormErrors>({});
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const EMAIL_MAX_LENGTH = 100;
  const NAME_MAX_LENGTH = 50;

  const [avatarUploading, setAvatarUploading] = useState(false);

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setAvatarUploading(true);
      const url = await uploadToS3(file);

      setForm(prev => ({
        ...prev,
        avatarUrl: url,
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setAvatarUploading(false);
      e.target.value = "";
    }
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        const data = await userService.getProfile();

        if (data) {
          const formData: FormData = {
            name: data?.name || data?.userName || '',
            email: data?.email || '',
            avatarUrl: data?.avatarUrl || data?.profile_picture || '',
          };
          setForm(formData);
          setInitialForm(formData);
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
    if (name === 'email') {
      newValue = value.slice(0, EMAIL_MAX_LENGTH);
    } else if (name === 'name') {
      newValue = value.slice(0, NAME_MAX_LENGTH);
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
        email: form.email,
        profile_picture: form.avatarUrl,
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
          {/* Avatar usando o seletor de avatares, sem upload de arquivo */}
          <div className={styles.avatarUpload}>
            <AvatarSelectorModal
              initialSelected={form.avatarUrl}
              onSelect={
                editing
                  ? (id: string) =>
                    setForm(prev => ({
                      ...prev,
                      avatarUrl: id,
                    }))
                  : undefined
              }
              size={120}
              disabled={!editing}
            />
          </div>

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
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h3>Excluir Conta</h3>
            <p>Deseja deletar sua conta?</p>
            <div className={styles.modalButtons}>
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={saving}
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={saving}
              >
                {saving ? 'Deletando...' : 'Confirmar'}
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
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h3>Sair do Aplicativo</h3>
            <p>Deseja sair do aplicativo?</p>
            <div className={styles.modalButtons}>
              <button onClick={() => setShowLogoutModal(false)}>
                Cancelar
              </button>
              <button
                onClick={handleLogout}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Account;
