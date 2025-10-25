import React, { useState } from 'react';
import styles from '../styles/PostYourQuestion.module.css';
import RedHeartIcon from "../icons/RedHeartIcon";
import ArrowIcon from "../icons/ArrowIcon";

const TITLE_MAX = 100;
const TEXT_MAX = 5000;
const KEYWORDS_MAX = 20;

const PostYourQuestion: React.FC = () => {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [keywords, setKeywords] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [touched, setTouched] = useState({ title: false, text: false });

  const handleSubmit = () => {
    setTouched({ title: true, text: true });

    if (!title.trim() || !text.trim()) return;

    const dataToSend = {
      title,
      text,
      keywords: keywords.split(',').map(k => k.trim()).filter(k => k),
      isAnonymous
    };

    alert(`Dados enviados para o backend:\n${JSON.stringify(dataToSend, null, 2)}`);

    setTitle('');
    setText('');
    setKeywords('');
    setIsAnonymous(false);
    setTouched({ title: false, text: false });
  };

  const handleBack = () => window.history.back();

  const isFormValid = title.trim() !== '' && text.trim() !== '';

  const handleChange = (field: 'title' | 'text', value: string) => {
    if (!touched[field]) setTouched(prev => ({ ...prev, [field]: true }));
    if (field === 'title') setTitle(value.slice(0, TITLE_MAX));
    if (field === 'text') setText(value.slice(0, TEXT_MAX));
  };

  const handleKeywordsChange = (value: string) => {
    const wordsArray = value
      .split(',')
      .map(k => k.trim())
      .filter(k => k); 

    if (wordsArray.length <= KEYWORDS_MAX) {
      setKeywords(value);
      
    } else {
      setKeywords(wordsArray.slice(0, KEYWORDS_MAX).join(', '));
    }
  };

  const keywordsCount = keywords
    .split(',')
    .map(k => k.trim())
    .filter(k => k !== '').length;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button className={styles.backButton} onClick={handleBack}>
          <ArrowIcon className={styles.backIcon} color="#DF3841" circleColor="#FFFFFF" />
          <span className={styles.backText}>Voltar</span>
        </button>
      </header>

      <div className={styles.whiteContainer}>
        <div className={styles.heartIcon}><RedHeartIcon /></div>

        <div className={styles.content}>
          <div className={styles.pageTitle}><h1>Publique sua dúvida</h1></div>

          <div className={styles.formContainer}>
            <div className={styles.formSection}>
              <label htmlFor="title" className={styles.label}>
                Título<span className={styles.required}>*</span>
              </label>
              <input
                id="title"
                type="text"
                placeholder="Resuma o assunto em uma frase."
                className={`${styles.input} ${touched.title && !title.trim() ? styles.errorInput : ''}`}
                value={title}
                onChange={(e) => handleChange('title', e.target.value)}
              />
              <div className={styles.charCounter}>{title.length}/{TITLE_MAX}</div>
            </div>

            <div className={styles.formSection}>
              <label htmlFor="text" className={styles.label}>
                Texto<span className={styles.required}>*</span>
              </label>
              <textarea
                id="text"
                rows={5}
                placeholder="Corpo do texto."
                className={`${styles.textarea} ${touched.text && !text.trim() ? styles.errorInput : ''}`}
                value={text}
                onChange={(e) => handleChange('text', e.target.value)}
              />
              <div className={styles.charCounter}>{text.length}/{TEXT_MAX}</div>
            </div>

            <div className={styles.formSection}>
              <label htmlFor="keywords" className={styles.label}>Palavras chaves</label>
              <input
                id="keywords"
                type="text"
                placeholder="Palavras chaves separadas por vírgula."
                className={styles.input}
                value={keywords}
                onChange={(e) => handleKeywordsChange(e.target.value)}
              />
              <div className={styles.charCounter}>{keywordsCount}/{KEYWORDS_MAX}</div>
            </div>

            <div className={styles.anonymousSection}>
              <label className={styles.anonymousLabel}>Anônimo</label>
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

            <div className={styles.submitSection}>
              <button
                className={`${styles.submitButton} ${!isFormValid ? styles.disabledButton : ''}`}
                onClick={handleSubmit}
                disabled={!isFormValid}
              >
                Publicar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostYourQuestion;
