import React, { useState, useEffect, useCallback, useRef } from "react";
import styles from "../styles/ForumAdmin.module.css";
import SearchBar from "../components/SearchBar";
import { Categories } from "../components/Categories/Categories";
import EmptyState from "../components/EmptyState";
import CircleIcon from "../icons/CircleIcon";
import FatCircleIcon from "../icons/FatCircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import CircleHeartIcon from "../icons/CircleHeartIcon";
import ClaraImg from "../assets/Clara.png";
import CoraImg from "../assets/Cora.png";
import RafaImg from "../assets/Rafa.png";
import VitorImg from "../assets/Vitor.png";
import forumService from "../services/forumService";
import type { Question } from "../types/forum";
import { useNavigate } from 'react-router-dom';
import TrashIcon from "../icons/TrashIcon";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";
import liaProfile from "../assets/liaProfile.png";
import coraProfile from "../assets/coraProfile.png";
import vitorProfile from "../assets/vitorProfile.png";
import rafaProfile from "../assets/rafaProfile.png";
import claraProfile from "../assets/claraProfile.png";



type ForumPost = {
  id: string;
  author: string;
  question: string;
  timestamp: string;
  isAnonymous?: boolean;
  replies?: number;
  avatarUrl?: string | null;
};

const POSTS_PER_PAGE = 10;

const mapQuestionToForumPost = (q: Question): ForumPost => {
  const author = q.is_anonymous ? 'Anônimo' : q.user?.name || 'Usuário';
  const questionText = q.title && q.title.trim().length > 0 ? q.title : q.text;
  const timestamp = formatRelativeTime(q.creation_date);
  return {
    id: q.question_id,
    author,
    question: questionText,
    timestamp,
    isAnonymous: q.is_anonymous,
    replies: q._count?.replies ?? 0,
    avatarUrl: q.user?.profile_picture ?? null,
  };
};

export function resolveUserAvatar(profilePicture: string | null): string {
  if (!profilePicture) {
    return "👤";
  }

  if (profilePicture.startsWith("http://") || profilePicture.startsWith("https://")) {
    return profilePicture;
  }

  const map: Record<string, string> = {
    lia: liaProfile,
    cora: coraProfile,
    tor: vitorProfile,
    rafa: rafaProfile,
    clara: claraProfile,
  };

  return map[profilePicture] ?? "👤";
}

const formatRelativeTime = (isoDate?: string) => {
  if (!isoDate) return '';
  const rtf = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });
  const date = new Date(isoDate);
  const now = new Date();
  const seconds = Math.round((date.getTime() - now.getTime()) / 1000);

  const divisions: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, 'second'],
    [60, 'minute'],
    [24, 'hour'],
    [7, 'day'],
    [4.34524, 'week'],
    [12, 'month'],
    [Number.POSITIVE_INFINITY, 'year'],
  ];

  let duration = seconds;
  for (let i = 0; i < divisions.length; i++) {
    const [limit, unit] = divisions[i];
    if (Math.abs(duration) < limit) {
      const value = Math.round(duration);
      return rtf.format(value, unit as Intl.RelativeTimeFormatUnit);
    }
    duration = Math.round(duration / limit);
  }

  return '';
};

const truncateName = (fullName: string, maxChars = 30) => {
  if (!fullName) return fullName;
  if (fullName.length <= maxChars) return fullName;
  return fullName.slice(0, maxChars - 1) + '…';
};

const ForumAdmin: React.FC = () => {
  // Estado inicial: modal fechado
const [showDeleteModal, setShowDeleteModal] = useState(false);

// Abre o modal
const openDeleteModal = () => {
  setShowDeleteModal(true);
};

// Confirma exclusão
const confirmDelete = () => {
  console.log("Confirmar exclusão"); // aqui vai sua lógica de deleção
  setShowDeleteModal(false);
};

// Cancela exclusão
const cancelDelete = () => {
  setShowDeleteModal(false);
};
  
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<"Todas" | "Recentes" | "Suas perguntas">("Todas");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [error, setError] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const navigate = useNavigate();
  const [isSmallScreen, setIsSmallScreen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= 840;
  });
  const [isExtraSmall, setIsExtraSmall] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= 400;
  });

  const loadMorePosts = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const apiFilter = selectedCategory === 'Suas perguntas' ? 'mine' : selectedCategory === 'Recentes' ? 'recent' : 'all';
      const response = await forumService.getPosts({
        search: searchTerm || undefined,
        filter: apiFilter as 'all' | 'recent' | 'mine',
        cursor: cursor || undefined,
        take: POSTS_PER_PAGE,
      });

      const newPosts = response.data.map(mapQuestionToForumPost);
      setPosts(prevPosts => [...prevPosts, ...newPosts]);
      setCursor(response.nextCursor);
      setHasMore(Boolean(response.nextCursor));
    } catch (err) {
      setError(true);
    } finally {
      setLoadingMore(false);
    }
  }, [cursor, hasMore, loadingMore, searchTerm]);

  const observer = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useCallback((node: HTMLDivElement | null) => {
    if (loading || loadingMore) return;
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !error) {
        loadMorePosts();
      }
    });

    if (node) observer.current.observe(node);
  }, [loadMorePosts, loading, loadingMore, hasMore, error]);

  const handleInitialLoad = useCallback(() => {
    setLoading(true);
    setError(false);
    setPosts([]);
    (async () => {
      try {
        const apiFilter = selectedCategory === 'Suas perguntas' ? 'mine' : selectedCategory === 'Recentes' ? 'recent' : 'all';
        const response = await forumService.getPosts({
          search: searchTerm || undefined,
          filter: apiFilter as 'all' | 'recent' | 'mine',
          cursor: null,
          take: POSTS_PER_PAGE,
        });

        const mapped = response.data.map(mapQuestionToForumPost);
        setPosts(mapped);
        setCursor(response.nextCursor);
        setHasMore(Boolean(response.nextCursor));
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [searchTerm, selectedCategory]);

  useEffect(() => {
    handleInitialLoad();
  }, [handleInitialLoad]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => {
      const w = window.innerWidth;
      setIsSmallScreen(w <= 840);
      setIsExtraSmall(w <= 400);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handlePublishPost = () => { navigate("/post-question");  };
  const handlePostClick = (postId: string) => console.log("Navegar para pergunta:", postId);

  const AvatarImage: React.FC<{ src?: string | null; alt: string }> = ({ src, alt }) => {
    const [loaded, setLoaded] = useState(false);
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
      return <>{"👤"}</>;
    }

    return (
      <img
        className={`${styles.avatarImg} ${loaded ? styles.loaded : ''}`}
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
    );
  };

  return (
    <>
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

      <div className={styles.characterImages}>
        <img 
          src={ClaraImg} 
          alt="Clara character" 
          className={`${styles.characterImg} ${styles.clara}`}
        />
        <img 
          src={CoraImg} 
          alt="Cora character" 
          className={`${styles.characterImg} ${styles.cora}`}
        />
        <img 
          src={RafaImg} 
          alt="Rafa character" 
          className={`${styles.characterImg} ${styles.rafa}`}
        />
        <img 
          src={VitorImg} 
          alt="Vitor character" 
          className={`${styles.characterImg} ${styles.vitorUpside}`}
        />
      </div>

      <div className={styles.forumPage}>
        <div className={styles.headerSearchSection}>
            <div className={styles.headerRow}>
              <div className={styles.headerText}>
                <h1 className={styles.forumGreeting}>Olá, Maria!</h1>
                <p className={styles.forumSubtitle}>Este é o fórum de apoio.</p>
              </div>
              <button className={styles.publishBtn} onClick={handlePublishPost}>Fazer publicação</button>
            </div>
            <div className={styles.searchContainer}>
              <div className={styles.searchBarWrap}>
                <SearchBar onSearch={setSearchTerm} />
                <CircleHeartIcon className={styles.searchIcon} />
              </div>
            </div>
          <div className={styles.categoriesWrapper}>
              <Categories
                  selectedCategory={selectedCategory}
                  onCategoryChange={(category) => {
                  if (category === "Todas" || category === "Recentes" || category === "Suas perguntas") {
                      setSelectedCategory(category);
                  }
                  }}
                  type="forum"
                  showTitle={false}
              />
          </div>
        </div>
        {loading ? (
          <div className={styles.loadingMessage}>Carregando posts...</div>
        ) : error && posts.length === 0 ? (
          <div className={styles.errorContainer}>
            <p>Ocorreu um erro ao carregar os posts.</p>
            <button className={styles.publishBtn} onClick={handleInitialLoad}>
              Tentar novamente
            </button>
          </div>
        ) : posts.length === 0 ? (
          <EmptyState
            icon="💬"
            title="Nenhum post disponível no momento"
            description={
              searchTerm.trim()
                ? "Não encontramos posts com esse termo de busca."
                : "Seja o primeiro a fazer uma pergunta no fórum!"
            }
            suggestions={
              searchTerm.trim()
                ? [
                    "Verificar se digitou corretamente",
                    "Tentar palavras mais simples",
                  ]
                : [
                    "Fazer uma nova pergunta",
                    "Navegar pelas diferentes categorias",
                  ]
            }
            type={searchTerm.trim() ? "search" : "empty"}
          />
        ) : (
          <div className={styles.postsContainer}>
            {posts.map((post) => (
              <div key={post.id} className={styles.postWrapper}>
                  <div className={styles.authorAvatar}>
                    {post.isAnonymous ? (
                      "👤"
                    ) : (
                      <AvatarImage
                        src={resolveUserAvatar(post.avatarUrl ?? null)}
                        alt={`${post.author} avatar`}
                      />
                    )}
                  </div>
                  <div 
                      className={`${styles.forumPost} ${styles.clickablePost}`} 
                      onClick={() => handlePostClick(post.id)}
                  >
                      <div className={styles.postHeader}>
                        
              <span
                className={styles.authorName}
                title={post.isAnonymous ? 'Anônimo' : post.author}
                aria-label={post.isAnonymous ? 'Anônimo' : post.author}
              >
                     {post.isAnonymous ? "Anônimo" : (isSmallScreen ? truncateName(post.author, isExtraSmall ? 15 : 30) : post.author)}
              </span>
                          <span className={styles.postTimestamp}>{post.timestamp}</span>
                          <button className={styles.TrashIcon} onClick={openDeleteModal}>
                            <TrashIcon/>
                          </button>
                          <ConfirmDeleteModal
                            isOpen={showDeleteModal}
                            onConfirm={confirmDelete}
                            onCancel={() => {setShowDeleteModal(false)}}
                            title="Certeza que deseja excluir?"
                            buttonColorCancel="#FFFFFF"
                            buttonColorConfirm="#DF3841"
                            buttonBorderCancel="2px solid #DF3841"
                            buttonFontColorCancel="#DF3841"
                          />

                      </div>
                      <div className={styles.postContent}>
                          <p className={styles.postQuestion}>{post.question}</p>
                      </div>
                      
                  </div>
              </div>
            ))}
            {loadingMore ? (
              <div className={styles.loadingMessage}>Carregando mais...</div>
            ) : error && hasMore? (
              <div className={styles.errorContainer}>
                <p>Falha ao carregar mais posts.</p>
                <button className={styles.publishBtn} onClick={loadMorePosts}>
                  Tentar novamente
                </button>
              </div>
            ) : hasMore ? (
              <div ref={loadMoreRef} />
            ) : null}
          </div>
        )}
      </div>
    </>
  );
};
export default ForumAdmin;