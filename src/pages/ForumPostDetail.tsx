import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import styles from "../styles/ForumPostDetail.module.css";
import RedHeartIcon from "../icons/RedHeartIcon";
import ArrowIcon from "../icons/ArrowIcon";
import forumService from "../services/forumService";
import type { ApiForumPost } from "../types/forum";

const ForumPostDetail: React.FC = () => {
  const { id: postId } = useParams<{ id: string }>();

  const [post, setPost] = useState<ApiForumPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingReply, setLoadingReply] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newReply, setNewReply] = useState("");

  const formatDateTime = (value: string | Date) => {
    const d = typeof value === "string" ? new Date(value) : value;
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString("pt-BR");
  };

  const loadPost = useCallback(async () => {
    if (!postId) {
      setError("Publicação não encontrada.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await forumService.getPostById(postId);
      setPost(data);
    } catch (err: any) {
      setError(err?.message || "Erro ao carregar publicação.");
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    void loadPost();
  }, [loadPost]);

  const handleBack = () => {
    window.history.back();
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReply.trim() || !postId) return;

    try {
      setLoadingReply(true);
      await forumService.createReply(postId, {
        text: newReply.trim(),
        is_anonymous: false, // ou true, se quiser default anônimo
      });
      setNewReply("");
      await loadPost();
    } catch (err: any) {
      setError(err?.message || "Erro ao publicar resposta.");
    } finally {
      setLoadingReply(false);
    }
  };


  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.whiteContainer}>
          <div className={styles.content}>Carregando publicação...</div>
        </div>
      </div>
    );
  }

  if (error || !post) {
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
          <div className={styles.content}>
            <p>{error || "Publicação não encontrada."}</p>
          </div>
        </div>
      </div>
    );
  }

  const authorName = post.is_anonymous ? "Anônimo" : post.author?.name || "Usuário";
  const postTimestamp = `Publicado em ${formatDateTime(post.created_at)}`;

  return (
    <div className={styles.container}>
      {/* Header com botão voltar */}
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
              {post.author?.avatar ? (
                <img
                  src={post.author.avatar}
                  alt="avatar"
                  className={styles.avatar}
                />
              ) : null}
              <div className={styles.authorDetails}>
                <span className={styles.authorName}>{authorName}</span>
                <span className={styles.timestamp}>{postTimestamp}</span>
              </div>
            </div>

            <h1 className={styles.postTitle}>{post.title}</h1>

            <div className={styles.postContent}>
              {post.body.split("\n").map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className={styles.keywordsSection}>
              <span className={styles.keywordsLabel}>Palavras chaves:</span>
              <div className={styles.keywordsContainer}>
                {post.tags?.map((tag, index) => (
                  <span key={index} className={styles.keyword}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.divider} />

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
                className={`${styles.submitButton} ${!newReply.trim() || loadingReply ? styles.disabledButton : ""
                  }`}
                disabled={!newReply.trim() || loadingReply}
              >
                {loadingReply ? "Publicando..." : "Publicar resposta"}
              </button>
            </form>
          </div>

          <div className={styles.divider} />

          {/* Lista de respostas */}
          <div className={styles.repliesSection}>
            <h2 className={styles.repliesTitle}>Respostas</h2>
            {post.replies?.length === 0 && (
              <p className={styles.noRepliesText}>
                Ainda não há respostas para esta pergunta.
              </p>
            )}
            {post.replies?.map((reply, index) => (
              <div key={reply.id}>
                <div className={styles.replyItem}>
                  <div className={styles.replyHeader}>
                    <div className={styles.authorInfo}>
                      <div className={styles.avatar}>
                        {reply.author?.avatar ? (
                          <img
                            src={reply.author.avatar}
                            alt="avatar"
                            className={styles.avatar}
                          />
                        ) : null}
                      </div>
                      <div className={styles.authorDetails}>
                        <div className={styles.authorNameContainer}>
                          <span className={styles.replyAuthor}>
                            {reply.author?.name || "Usuário"}
                          </span>
                        </div>
                        <span className={styles.timestamp}>
                          {formatDateTime(reply.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className={styles.replyContent}>{reply.content}</div>
                </div>
                {index < post.replies.length - 1 && (
                  <div className={styles.replyDivider} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForumPostDetail;
