import React, { useState, useEffect, useCallback, useRef } from "react";
import styles from "../styles/ForumContent.module.css";
import SearchBar from "../components/SearchBar";
import { Categories } from "../components/Categories/Categories";
import EmptyState from "../components/EmptyState";
import CircleIcon from "../icons/CircleIcon";
import FatCircleIcon from "../icons/FatCircleIcon";
import RedHeartIcon from "../icons/RedHeartIcon";
import CircleGreenHeartIcon from "../icons/CircleGreenHeartIcon";
import ClaraImg from "../assets/Clara.png";
import CoraImg from "../assets/Cora.png";
import RafaImg from "../assets/Rafa.png";
import VitorImg from "../assets/Vitor.png";

interface ForumPost {
  id: string;
  author: string;
  question: string;
  timestamp: string;
  isAnonymous?: boolean;
}

const allMockPosts: ForumPost[] = Array.from({ length: 30 }, (_, i) => ({
  id: `${i + 1}`,
  author: i % 4 === 0 ? "Anônimo" : "João Vitor",
  question: `Pergunta de exemplo número ${i + 1}: Qual é a idade certa para começar a falar sobre educação sexual?`,
  timestamp: `${i + 2} horas atrás`,
  isAnonymous: i % 4 === 0,
}));

const POSTS_PER_PAGE = 8;

const fetchPostsFromApi = async (
  cursor: string | null = null,
  searchTerm: string = ""
): Promise<{ posts: ForumPost[]; nextCursor: string | null; hasMore: boolean }> => {
  await new Promise(resolve => setTimeout(resolve, 1000));

  if (Math.random() > 0.90) {
    throw new Error("Falha simulada na API");
  }

  const filteredData = allMockPosts.filter(post => 
    post.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const startIndex = cursor ? filteredData.findIndex(p => p.id === cursor) + 1 : 0;
  
  if (startIndex === -1 || (startIndex === 0 && cursor !== null)) {
      return { posts: [], nextCursor: null, hasMore: false };
  }

  const paginatedPosts = filteredData.slice(startIndex, startIndex + POSTS_PER_PAGE);
  const lastPost = paginatedPosts[paginatedPosts.length - 1];
  const nextCursor = lastPost ? lastPost.id : null;
  const hasMore = startIndex + POSTS_PER_PAGE < filteredData.length;
  
  return { posts: paginatedPosts, nextCursor, hasMore };
};


const ForumContent: React.FC = () => {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<"Todas" | "Recentes" | "Suas perguntas">("Todas");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [error, setError] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const loadMorePosts = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const response = await fetchPostsFromApi(cursor, searchTerm);
      setPosts(prevPosts => [...prevPosts, ...response.posts]);
      setCursor(response.nextCursor);
      setHasMore(response.hasMore);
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

    fetchPostsFromApi(null, searchTerm)
      .then(response => {
        setPosts(response.posts);
        setCursor(response.nextCursor);
        setHasMore(response.hasMore);
      })
      .catch(() => {
        setError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [searchTerm, selectedCategory]);

  useEffect(() => {
    handleInitialLoad();
  }, [handleInitialLoad]);

  const handlePublishPost = () => console.log("Abrir modal de nova publicação");
  const handlePostClick = (postId: string) => console.log("Navegar para pergunta:", postId);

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
                <SearchBar onSearch={setSearchTerm} />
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
                      {post.isAnonymous ? "🎭" : "👤"}
                  </div>
                  <div 
                      className={`${styles.forumPost} ${styles.clickablePost}`} 
                      onClick={() => handlePostClick(post.id)}
                  >
                      <div className={styles.postHeader}>
                          <span className={styles.authorName}>
                              {post.isAnonymous ? "Anônimo" : post.author}
                          </span>
                          <span className={styles.postTimestamp}>{post.timestamp}</span>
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
export default ForumContent;