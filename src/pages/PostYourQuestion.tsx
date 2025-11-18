import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../styles/PostYourQuestion.module.css";
import RedHeartIcon from "../icons/RedHeartIcon";
import ArrowIcon from "../icons/ArrowIcon";
import forumService from "../services/forumService";

const TITLE_MAX = 100;
const TEXT_MAX = 5000;
const KEYWORDS_MAX = 20;

type Field = "title" | "text" | "keywords";

type TouchedState = {
  title: boolean;
  text: boolean;
  keywords: boolean;
};

type ErrorState = {
  title?: string;
  text?: string;
  keywords?: string;
};

const PostYourQuestion: React.FC = () => {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [keywords, setKeywords] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [touched, setTouched] = useState<TouchedState>({
    title: false,
    text: false,
    keywords: false,
  });
  const [errors, setErrors] = useState<ErrorState>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const navigate = useNavigate();

  const keywordsCount = keywords
    .split(",")
    .map((k) => k.trim())
    .filter((k) => k !== "").length;

  const validate = (values?: {
    title?: string;
    text?: string;
    keywords?: string;
  }): ErrorState => {
    const valTitle = values?.title ?? title;
    const valText = values?.text ?? text;
    const valKeywords = values?.keywords ?? keywords;

    const nextErrors: ErrorState = {};

    if (!valTitle.trim()) {
      nextErrors.title = "Título é obrigatório.";
    }

    if (!valText.trim()) {
      nextErrors.text = "Texto é obrigatório.";
    } else if (valText.trim().length < 16) {
      nextErrors.text = "O texto deve ter pelo menos 16 caracteres.";
    }

    const count = valKeywords
      .split(",")
      .map((k) => k.trim())
      .filter((k) => k !== "").length;

    if (count > KEYWORDS_MAX) {
      nextErrors.keywords = `Máximo de ${KEYWORDS_MAX} palavras-chave.`;
    }

    return nextErrors;
  };

  const markTouched = (field: Field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleBlur = (field: Field) => {
    markTouched(field);
    const nextErrors = validate();
    setErrors(nextErrors);
  };

  const handleTitleChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const value = e.target.value.slice(0, TITLE_MAX);
    setTitle(value);

    if (touched.title) {
      setErrors(validate({ title: value }));
    }
  };

  const handleTextChange: React.ChangeEventHandler<HTMLTextAreaElement> = (e) => {
    const value = e.target.value.slice(0, TEXT_MAX);
    setText(value);

    if (touched.text) {
      setErrors(validate({ text: value }));
    }
  };

  const handleKeywordsChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const value = e.target.value;
    const wordsArray = value
      .split(",")
      .map((k) => k.trim())
      .filter((k) => k);

    const clamped =
      wordsArray.length <= KEYWORDS_MAX
        ? value
        : wordsArray.slice(0, KEYWORDS_MAX).join(", ");

    setKeywords(clamped);

    if (touched.keywords) {
      setErrors(validate({ keywords: clamped }));
    }
  };

  const handleSubmit = async () => {
    setSubmitError(null);
    setTouched({ title: true, text: true, keywords: true });

    const validationErrors = validate();
    setErrors(validationErrors);

    const hasErrors = Object.keys(validationErrors).length > 0;
    if (hasErrors || submitting) return;

    const payload = {
      title: title.trim(),
      text: text.trim(),
      keywords: keywords
        .split(",")
        .map((k: string) => k.trim())
        .filter((k: string) => k),
      is_anonymous: isAnonymous,
    } as const;

    try {
      setSubmitting(true);
      const created = await forumService.createPost(payload);

      setTitle("");
      setText("");
      setKeywords("");
      setIsAnonymous(false);
      setTouched({ title: false, text: false, keywords: false });
      setErrors({});
      setSubmitError(null);

      if (created?.question_id) {
        navigate("/forum");
      } else {
        navigate("/forum");
      }
    } catch (e: any) {
      setSubmitError(e?.message || "Falha ao publicar sua pergunta.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => window.history.back();

  const isFormValid = title.trim() !== "" && text.trim().length >= 16;

  const titleErrorVisible = touched.title && !!errors.title;
  const textErrorVisible = touched.text && !!errors.text;
  const keywordsErrorVisible = touched.keywords && !!errors.keywords;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button className={styles.backButton} onClick={handleBack}>
          <ArrowIcon
            className={styles.backIcon}
            color="#DF3841"
            circleColor="#FFFFFF"
          />
          <span className={styles.backText}>Voltar</span>
        </button>
      </header>

      <div className={styles.whiteContainer}>
        <div className={styles.heartIcon}>
          <RedHeartIcon />
        </div>

        <div className={styles.content}>
          <div className={styles.pageTitle}>
            <h1>Publique sua dúvida</h1>
          </div>

          {submitError && (
            <div className={styles.submitError} role="alert">
              {submitError}
            </div>
          )}

          <div className={styles.formContainer}>
            {/* Title */}
            <div className={styles.formSection}>
              <label htmlFor="title" className={styles.label}>
                Título<span className={styles.required}>*</span>
              </label>
              <input
                id="title"
                type="text"
                placeholder="Resuma o assunto em uma frase."
                className={`${styles.input} ${titleErrorVisible ? styles.inputError : ""
                  }`}
                value={title}
                onChange={handleTitleChange}
                onBlur={() => handleBlur("title")}
                aria-invalid={titleErrorVisible}
                aria-describedby="title-error title-counter"
              />
              <div className={styles.fieldFooter}>
                <span
                  id="title-error"
                  className={styles.fieldError}
                  aria-live="polite"
                >
                  {titleErrorVisible ? errors.title : "\u00A0"}
                </span>
                <span
                  id="title-counter"
                  className={styles.charCounter}
                  aria-live="off"
                >
                  {title.length}/{TITLE_MAX}
                </span>
              </div>
            </div>

            {/* Text */}
            <div className={styles.formSection}>
              <label htmlFor="text" className={styles.label}>
                Texto<span className={styles.required}>*</span>
              </label>
              <textarea
                id="text"
                rows={5}
                placeholder="Corpo do texto."
                className={`${styles.textarea} ${textErrorVisible ? styles.inputError : ""
                  }`}
                value={text}
                onChange={handleTextChange}
                onBlur={() => handleBlur("text")}
                aria-invalid={textErrorVisible}
                aria-describedby="text-error text-counter"
              />
              <div className={styles.fieldFooter}>
                <span
                  id="text-error"
                  className={styles.fieldError}
                  aria-live="polite"
                >
                  {textErrorVisible ? errors.text : "\u00A0"}
                </span>
                <span
                  id="text-counter"
                  className={styles.charCounter}
                  aria-live="off"
                >
                  {text.length}/{TEXT_MAX}
                </span>
              </div>
            </div>

            {/* Keywords */}
            <div className={styles.formSection}>
              <label htmlFor="keywords" className={styles.label}>
                Palavras-chave
              </label>
              <input
                id="keywords"
                type="text"
                placeholder="Palavras-chave separadas por vírgula."
                className={`${styles.input} ${keywordsErrorVisible ? styles.inputError : ""
                  }`}
                value={keywords}
                onChange={handleKeywordsChange}
                onBlur={() => handleBlur("keywords")}
                aria-invalid={keywordsErrorVisible}
                aria-describedby="keywords-error keywords-counter"
              />
              <div className={styles.fieldFooter}>
                <span
                  id="keywords-error"
                  className={styles.fieldError}
                  aria-live="polite"
                >
                  {keywordsErrorVisible ? errors.keywords : "\u00A0"}
                </span>
                <span
                  id="keywords-counter"
                  className={styles.charCounter}
                  aria-live="off"
                >
                  {keywordsCount}/{KEYWORDS_MAX}
                </span>
              </div>
            </div>

            {/* Anonymous toggle */}
            <div className={styles.anonymousSection}>
              <span className={styles.anonymousLabel}>Anônimo</span>
              <div className={styles.toggleContainer}>
                <label className={styles.switch}>
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                  />
                  <span className={styles.slider}></span>
                </label>
              </div>
            </div>

            {/* Submit */}
            <div className={styles.submitSection}>
              <button
                type="button"
                className={`${styles.submitButton} ${!isFormValid || submitting ? styles.disabledButton : ""
                  }`}
                onClick={handleSubmit}
                disabled={!isFormValid || submitting}
              >
                {submitting ? "Publicando..." : "Publicar"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostYourQuestion;
