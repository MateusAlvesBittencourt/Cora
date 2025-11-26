import { CameraAlt, Visibility, VisibilityOff } from "@mui/icons-material";
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styles from "../styles/SpecialistEdit.module.css";

import CoraImg from "../assets/Cora.png";
import { AdminNavbar } from "../components/Navbar/AdminNavbar";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import CircleIcon from "../icons/CircleIcon";
import FatCircleIcon from "../icons/FatCircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import SpecialistService from "../services/SpecialistService";

interface SpecialistData {
  id: string;
  nome_completo: string;
  email: string;
  especialidade: string;
  numero_conselho: string;
  biografia: string;
  foto?: string | null;
}

interface FormData {
  nome: string;
  email: string;
  especialidade: string;
  numeroConselho: string;
  senha: string;
  biografia: string;
  foto: string; // URL (S3 ou outra)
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
  return `specialists/${id}${ext}`;
};

const buildObjectUrl = (key: string) =>
  `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com/${encodeURIComponent(
    key,
  )}`;

const uploadToS3 = async (file: File): Promise<string> => {
  if (!S3_BUCKET || !S3_REGION) {
    throw new Error("S3_BUCKET ou S3_REGION não configurados");
  }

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
    console.error("Falha no upload S3", res.status, await res.text().catch(() => ""));
    throw new Error("Falha ao enviar arquivo para o S3.");
  }

  return url;
};

const SpecialistEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [formData, setFormData] = useState<FormData>({
    nome: "",
    email: "",
    especialidade: "",
    numeroConselho: "",
    senha: "",
    biografia: "",
    foto: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [success, setSuccess] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);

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
        nome: specialistData.nome_completo || "",
        email: specialistData.email || "",
        especialidade: specialistData.especialidade || "",
        numeroConselho: specialistData.numero_conselho || "",
        senha: "",
        biografia: specialistData.biografia || "",
        foto: specialistData.foto || "",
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

    if (name === "senha") {
      if (value.length > 0 && value.length < 6) {
        setErrors((prev) => ({
          ...prev,
          senha: "Senha deve ter pelo menos 6 caracteres",
        }));
      } else if (errors.senha) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.senha;
          return newErrors;
        });
      }
    }
  };

  // upload direto para S3 ao selecionar arquivo, atualizando formData.foto com a URL
  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setAvatarUploading(true);
      const url = await uploadToS3(file);
      setFormData((prev) => ({ ...prev, foto: url }));

      if (errors.foto) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.foto;
          return newErrors;
        });
      }
    } catch (err) {
      console.error("Erro ao enviar imagem do especialista:", err);
      setErrors((prev) => ({
        ...prev,
        foto: "Falha ao enviar imagem. Tente novamente.",
      }));
    } finally {
      setAvatarUploading(false);
      e.target.value = "";
    }
  };

  const buildUpdatePayload = () => {
    const payload: Record<string, string> = {};

    const nome = formData.nome?.trim();
    if (nome) payload.full_name = nome;

    const especialidade = formData.especialidade?.trim();
    if (especialidade) payload.specialty = especialidade;

    const biografia = formData.biografia?.trim();
    if (biografia) payload.biography = biografia;

    const numeroConselho = formData.numeroConselho?.trim();
    if (numeroConselho) payload.council_number = numeroConselho;

    const foto = formData.foto?.trim();
    if (foto) payload.photo = foto;

    return payload;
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
      if (!id) return;

      const payload = buildUpdatePayload();

      const res = await SpecialistService.updateSpecialist(id, payload);
      console.log("res", res);

      setSuccess(true);
      setTimeout(() => navigate("/admin/specialists"), 2000);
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
            src={CoraImg}
            alt="Crianças"
            className={styles.groupImg}
          />
        </div>

        <div className={styles.rightSide}>
          <h1 className={styles.title}>Edição de especialista</h1>

          {/* Avatar: clique para fazer upload para S3 */}
          <label className={styles.avatarUpload}>
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              hidden
              disabled={isSubmitting || avatarUploading}
            />
            <div className={styles.avatarCircle}>
              {avatarUploading ? (
                <span className={styles.avatarLoading}>Enviando...</span>
              ) : formData.foto ? (
                <img
                  src={formData.foto}
                  alt="Foto do especialista"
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
                className={`${styles.salvarButton} ${!isFormValid() || isSubmitting ? styles.disabledButton : ""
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