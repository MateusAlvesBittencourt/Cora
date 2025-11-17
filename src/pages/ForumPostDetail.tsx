import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styles from '../styles/ForumPostDetail.module.css';
import RedHeartIcon from "../icons/RedHeartIcon";
import ArrowIcon from "../icons/ArrowIcon";
import forumService from '../services/forumService';
import type { ForumPost, CreateReplyDto, ApiForumPost, Reply, Author } from '../types/forum';

const ForumPostDetail: React.FC = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<ForumPost | null>(null);
  const [newReply, setNewReply] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (postId) {
      fetchPost();
    }
  }, [postId]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      setError(null);
      const postData: ApiForumPost = await forumService.getPostById(postId!);
      
      const formattedPost: ForumPost = {
        id: postData.id,
        title: postData.title,
        body: postData.body,
        tags: postData.tags || [],
        created_at: postData.created_at,
        is_anonymous: postData.is_anonymous,
        author: postData.author,
        replies: postData.replies || []
      };
      
      setPost(formattedPost);
    } catch (err) {
      console.error('Erro ao carregar post:', err);
      setError(err instanceof Error ? err.message : 'Erro ao carregar post');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleSubmitReply = async () => {
    if (!newReply.trim() || !postId) return;

    try {
      setSubmitting(true);
      setError(null);
      
      const replyData: CreateReplyDto = {
        text: newReply,
        is_anonymous: isAnonymous
      };

      await forumService.createReply(postId, replyData);
      
      await fetchPost();
      
      setNewReply('');
      setIsAnonymous(false);
    } catch (err) {
      console.error('Erro ao enviar resposta:', err);
      setError(err instanceof Error ? err.message : 'Erro ao enviar resposta');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getAuthorName = (author: Author, isAnonymous: boolean): string => {
    return isAnonymous ? 'Anônimo' : author.name;
  };

  const getAuthorAvatar = (author: Author, isAnonymous: boolean): string => {
    if (isAnonymous) {
      return 'none';
    }
    return author.avatar ? `url(${author.avatar})` : 'none';
  };

  if (loading) {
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
          <div className={styles.loading}>Carregando...</div>
        </div>
      </div>
    );
  }

  if (error && !post) {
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
          <div className={styles.errorContainer}>
            <p className={styles.errorText}>{error}</p>
            <button className={styles.retryButton} onClick={fetchPost}>
              Tentar Novamente
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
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
          <div className={styles.errorContainer}>
            <p className={styles.errorText}>Post não encontrado</p>
            <button className={styles.retryButton} onClick={handleBack}>
              Voltar para o Fórum
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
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

      <div className={styles.whiteContainer}>
        <div className={styles.heartIcon}>
          <RedHeartIcon />
        </div>

        <div className={styles.content}>
          <div className={styles.postHeader}>
            <div className={styles.authorSection}>
              <div 
                className={styles.avatar}
                style={{
                  backgroundImage: getAuthorAvatar(post.author, post.is_anonymous),
                  backgroundColor: post.is_anonymous ? '#D9D9D9' : (post.author.avatar ? 'transparent' : '#D9D9D9')
                }}
              ></div>
              <div className={styles.authorInfo}>
                <span className={styles.authorName}>
                  {getAuthorName(post.author, post.is_anonymous)}
                </span>
                <span className={styles.postDate}>{formatDate(post.created_at)}</span>
              </div>
            </div>
            
            <h1 className={styles.postTitle}>{post.title}</h1>
            
            <div className={styles.postContent}>
              {post.body.split('\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            
            {post.tags && post.tags.length > 0 && (
              <div className={styles.keywordsSection}>
                <span className={styles.keywordsLabel}>Palavras chaves:</span>
                <div className={styles.keywordsContainer}>
                  {post.tags.map((tag, index) => (
                    <span key={index} className={styles.keyword}>{tag}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className={styles.divider}></div>

          <div className={styles.replySection}>
            <textarea
              className={styles.replyTextarea}
              placeholder="Adicione uma resposta."
              value={newReply}
              onChange={(e) => setNewReply(e.target.value)}
              rows={4}
              disabled={submitting}
            />
            
            <div className={styles.anonymousSection}>
              <label className={styles.anonymousLabel}>Anônimo</label>
              <div className={styles.toggleContainer}>
                <label className={styles.switch}>
                  <input 
                    type="checkbox" 
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    disabled={submitting}
                  />
                  <span className={styles.slider}></span>
                </label>
              </div>
            </div>

            {error && (
              <div className={styles.errorMessage}>
                {error}
              </div>
            )}

            <div className={styles.submitSection}>
              <button 
                className={`${styles.submitButton} ${
                  !newReply.trim() || submitting ? styles.disabledButton : ''
                }`}
                onClick={handleSubmitReply}
                disabled={!newReply.trim() || submitting}
              >
                {submitting ? 'Publicando...' : 'Publicar Resposta'}
              </button>
            </div>
          </div>

          <div className={styles.divider}></div>

          <div className={styles.repliesSection}>
            {post.replies.length === 0 ? (
              <div className={styles.emptyState}>
                <p>Nenhuma resposta ainda. Seja o primeiro a responder!</p>
              </div>
            ) : (
              post.replies.map((reply: Reply, index: number) => (
                <React.Fragment key={reply.id}>
                  <div className={styles.replyItem}>
                    <div className={styles.replyHeader}>
                      <div className={styles.authorSection}>
                        <div 
                          className={styles.avatar}
                          style={{
                            backgroundImage: getAuthorAvatar(reply.author, reply.is_anonymous),
                            backgroundColor: reply.is_anonymous ? '#D9D9D9' : (reply.author.avatar ? 'transparent' : '#D9D9D9')
                          }}
                        ></div>
                        <div className={styles.authorInfo}>
                          <span className={`${styles.replyAuthor} ${
                            reply.author.name.includes('(') ? styles.specialist : ''
                          }`}>
                            {getAuthorName(reply.author, reply.is_anonymous)}
                          </span>
                          <span className={styles.replyDate}>{formatDate(reply.created_at)}</span>
                        </div>
                      </div>
                    </div>
                    <div className={styles.replyContent}>
                      {reply.content || reply.text}
                    </div>
                  </div>
                  
                  {index < post.replies.length - 1 && (
                    <div className={styles.replyDivider}></div>
                  )}
                </React.Fragment>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForumPostDetail;