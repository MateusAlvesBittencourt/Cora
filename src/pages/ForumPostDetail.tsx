import React, { useState } from 'react';
import styles from '../styles/ForumPostDetail.module.css';
import RedHeartIcon from "../icons/RedHeartIcon";
import ArrowIcon from "../icons/ArrowIcon";

interface Reply {
  id: string;
  author: string;
  isAnonymous: boolean;
  content: string;
  isSpecialist?: boolean;
  timestamp: string;
  isVerified?: boolean;
}

const ForumPostDetail: React.FC = () => {
  const [newReply, setNewReply] = useState('');
  
  const postData = {
    title: "Qual é a idade certa para começar a falar sobre educação sexual com as crianças?",
    content: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Morbi volutpat et justo id egestas. Sed malesuada pretium nunc, sit amet congue nunc dignissim in. Proin et sodales elit. Morbi ultrices sit amet elit id egestas. Aliquam vel neque vitae dolor tempor ullamcorper. Suspendisse pharetra convallis luctus. Donec aliquam id elit ut aliquet. Duis orci lectus, feugiat vel convallis sed, pellentesque vitae purus. Pellentesque felis tellus, viverra interdum turpis id, gravida auctor lorem. Nullam convallis consectetur turpis, lobortis rutrum orci volutpat a. Proin eget fermentum elit, quis pretium odio. Praesent quis efficitur augue, eget tristique leo. Nulla faucibus dolor est, sit amet lacinia lorem tincidunt eu.

Pellentesque felis tellus, viverra interdum turpis id, gravida auctor lorem. Nullam convallis consectetur turpis, lobortis rutrum orci volutpat a. Proin eget fermentum elit, quis pretium odio. Praesent quis efficitur augue, eget tristique leo. Nulla faucibus dolor est, sit amet lacinia lorem tincidunt eu.`,
    author: "Anônimo",
    isAnonymous: true,
    keywords: ["Educação sexual", "idade"],
    timestamp: "Publicado há 2 semanas"
  };

  const replies: Reply[] = [
    {
      id: "1",
      author: "Anônimo",
      isAnonymous: true,
      content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Morbi volutpat et justo id egestas. Sed malesuada pretium nunc, sit amet congue nunc.",
      timestamp: "Publicado há 2 semanas"
    },
    {
      id: "2",
      author: "Daniela (Pediatra)",
      isAnonymous: false,
      isSpecialist: true,
      isVerified: true,
      content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Morbi volutpat et justo id egestas. Sed malesuada pretium nunc, sit amet congue nunc.",
      timestamp: "Publicado há 2 semanas"
    }
  ];

  const handleBack = () => {
    window.history.back();
  };

  const handleSubmitReply = (e: React.FormEvent) => {
    e.preventDefault();
    // Lógica para enviar resposta será implementada posteriormente
    setNewReply('');
  };

  return (
    <div className={styles.container}>
      {/* Header com botão voltar */}
      <header className={styles.header}>
        <button 
          className={styles.backButton}
          onClick={handleBack}
        >
          <ArrowIcon
            className={styles.backIcon}
            color="#DF3841"
            circleColor="#FFFFFF"
          />
          <span className={styles.backText}>Voltar</span>
        </button>
      </header>

      {/* Container branco principal */}
      <div className={styles.whiteContainer}>
        {/* Ícone do coração decorativo no canto */}
        <div className={styles.heartIcon}>
          <RedHeartIcon />
        </div>

        <div className={styles.content}>
          {/* Seção do post principal */}
          <div className={styles.postSection}>
            <div className={styles.authorInfo}>
              <div className={styles.avatar}></div>
              <div className={styles.authorDetails}>
                <span className={styles.authorName}>{postData.author}</span>
                <span className={styles.timestamp}>{postData.timestamp}</span>
              </div>
            </div>

            <h1 className={styles.postTitle}>{postData.title}</h1>
            
            <div className={styles.postContent}>
              {postData.content.split('\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className={styles.keywordsSection}>
              <span className={styles.keywordsLabel}>Palavras chaves:</span>
              <div className={styles.keywordsContainer}>
                {postData.keywords.map((keyword, index) => (
                  <span key={index} className={styles.keyword}>{keyword}</span>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.divider}></div>

          {/* Seção de adicionar resposta */}
          <div className={styles.replyFormSection}>
            <h2 className={styles.replyFormTitle}>Adicione uma resposta.</h2>
            <form onSubmit={handleSubmitReply}>
              <textarea
                className={styles.replyTextarea}
                placeholder="Escreva sua resposta aqui..."
                value={newReply}
                onChange={(e) => setNewReply(e.target.value)}
                rows={4}
              />
              <button 
                type="submit"
                className={`${styles.submitButton} ${!newReply.trim() ? styles.disabledButton : ''}`}
                disabled={!newReply.trim()}
              >
                Publicar resposta
              </button>
            </form>
          </div>

          <div className={styles.divider}></div>

          {/* Lista de respostas */}
          <div className={styles.repliesSection}>
            <h2 className={styles.repliesTitle}>Respostas</h2>
            {replies.map((reply, index) => (
              <div key={reply.id}>
                <div className={styles.replyItem}>
                  <div className={styles.replyHeader}>
                    <div className={styles.authorInfo}>
                      <div className={styles.avatar}></div>
                      <div className={styles.authorDetails}>
                        <div className={styles.authorNameContainer}>
                          <span className={`${styles.replyAuthor} ${reply.isSpecialist ? styles.specialist : ''}`}>
                            {reply.author}
                          </span>
                          {reply.isVerified && (
                            <span className={styles.verifiedBadge}>
                              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                <circle cx="8" cy="8" r="8" fill="#4CAF50"/>
                                <path d="M6.5 10.5L4 8L3 9L6.5 12.5L13 6L12 5L6.5 10.5Z" fill="white"/>
                              </svg>
                              Verificado
                            </span>
                          )}
                        </div>
                        <span className={styles.timestamp}>{reply.timestamp}</span>
                      </div>
                    </div>
                  </div>
                  <div className={styles.replyContent}>
                    {reply.content}
                  </div>
                </div>
                {index < replies.length - 1 && <div className={styles.replyDivider}></div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForumPostDetail;